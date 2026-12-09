-- Business module: the deal memo written by PDS, sent to the counterpart,
-- answered by her (…20261202150101). Sent to the direction, the deal stays in
-- negotiation; validated, the accord de principe; sent by the negotiator
-- (PDS MIC 02/12/2026, 20261204100101: no longer the project's owner, who is
-- told the accord is validated), by e-mail or another way, it waits for the answer —
-- never in contracting by itself (Ibé's bug of 30/11); a request for changes
-- goes back to the negotiation and the next version, without a loop; the
-- daily reminders (7 at most); an answer by e-mail filed with PO's reading,
-- confirmed by a person; « Changer d'étape » stops the waiting.
-- Run with `supabase test db`.
begin;
select plan(82);

-- Fixtures ------------------------------------------------------------------
create function pg_temp.new_user(p_email text) returns uuid language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_user_meta_data)
  values (v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          p_email, now(), jsonb_build_object('first_name', split_part(p_email, '@', 1)));
  return v_id;
end $$;
create function pg_temp.act_as(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;
create function pg_temp.as_cron() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  execute 'set local role service_role';
end $$;

create temp table ids (name text primary key, id uuid) on commit drop;
grant all on ids to authenticated, service_role;
create temp table vars (k text primary key, v text) on commit drop;
grant all on vars to authenticated, service_role;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);

insert into ids
select r.name, pg_temp.new_user(r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('other_pm'), ('glen')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other_pm', 'project_manager'), ('glen', 'business_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'other_pm', 'glen');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated, service_role;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated, service_role;
create function pg_temp.told(p_who text, p_kind text, p_deal text default 'd1') returns integer
language sql as $$
  select count(*)::int from public.notifications
   where recipient_person_id = pg_temp.id_of(p_who || '_person') and kind = p_kind
     and subject_id = pg_temp.id_of(p_deal) $$;
create function pg_temp.memo(p_deal text default 'd1') returns public.deal_memos language sql as $$
  select * from public.deal_memos where deal_id = pg_temp.id_of(p_deal)
   order by number desc limit 1 $$;
grant execute on function pg_temp.memo(text) to authenticated, service_role;
create function pg_temp.at(p_deal text default 'd1') returns text language sql as $$
  select stage || '/' || coalesce(agreement_status, '-') from public.deals where id = pg_temp.id_of(p_deal) $$;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Bobyto'), ('Jay')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('bobyto', 'Bobyto'), ('jay', 'Jay')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

-- A collective launched and run by « owner », Bobyto invited, his deal given to Glen.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'm1', public.create_master(pg_temp.id_of('org'), 'Bendo ' || pg_temp.tag(),
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')));
insert into ids select 'c1', public.create_project(pg_temp.id_of('org'), 'Mic ' || pg_temp.tag(),
  'music_release', array[pg_temp.id_of('m1')], p_music_format => 'single');
insert into ids select 'a_c1', public.transmit_project(pg_temp.id_of('c1'), pg_temp.id_of('owner_person'));
-- A deal without project, Jay's, given to Glen too: Glen sends its memo.
insert into ids select 'd2', public.create_deal(
  p_artist_id => pg_temp.id_of('jay'), p_assignee_person_id => pg_temp.id_of('glen_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a_c1'), 'accepted');
reset role;
update public.projects set collective = true, artist_id = pg_temp.id_of('pds')
 where id = pg_temp.id_of('c1');
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.add_title_participation(
  (select id from public.project_titles where project_id = pg_temp.id_of('c1')), pg_temp.id_of('bobyto'));
reset role;
insert into ids select 'p1', id from public.title_participations where project_id = pg_temp.id_of('c1');
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select 'd1', public.create_deal(
  p_participation_id => pg_temp.id_of('p1'), p_assignee_person_id => pg_temp.id_of('glen_person'));
reset role;

-- The call took place; Glen's terms; one of PO's still to check.
insert into public.calls (organization_id, deal_id, title, occurred_at)
select pg_temp.id_of('org'), pg_temp.id_of(d), 'Call ' || d, now() - interval '1 hour'
  from (values ('d1'), ('d2')) as v (d);
insert into ids select 'k1', id from public.calls where deal_id = pg_temp.id_of('d1');
select pg_temp.act_as(pg_temp.id_of('glen'));
select public.set_deal_stage(pg_temp.id_of(d), 'call_planned') from (values ('d1'), ('d2')) as v (d);
select public.set_deal_stage(pg_temp.id_of(d), 'negotiation') from (values ('d1'), ('d2')) as v (d);
select public.set_deal_term(pg_temp.id_of(d), 'royalties', '{"units": 500000}', 'confirmed')
  from (values ('d1'), ('d2')) as v (d);
reset role;
insert into public.deal_call_proposals (organization_id, deal_id, call_id, kind, term_key, value,
                                       term_state, quote)
values (pg_temp.id_of('org'), pg_temp.id_of('d1'), pg_temp.id_of('k1'), 'term', 'credits',
        '{"text": "Bobyto en featuring"}', 'confirmed', 'il est crédité en feat');

-- Who reads the circuit -------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select is((select (sender_person_id, can_send, can_note_reply)
             from public.read_deal_memo_circuits(array[pg_temp.id_of('d1')])),
  (pg_temp.id_of('glen_person'), false, false),
  'the project''s owner no longer sends the memo of her project''s deal: its negotiator does');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select is((select (sender_person_id, can_send, can_note_reply, negotiator_email is not null)
             from public.read_deal_memo_circuits(array[pg_temp.id_of('d1')])),
  (pg_temp.id_of('glen_person'), true, true, true),
  'the negotiator sends the memo and notes the answer');
select is((select sender_person_id from public.read_deal_memo_circuits(array[pg_temp.id_of('d2')])),
  pg_temp.id_of('glen_person'), 'without a project, the negotiator sends');
reset role;
select pg_temp.act_as(pg_temp.id_of('other_pm'));
select is((select count(*)::int from public.read_deal_memo_circuits(array[pg_temp.id_of('d1')])), 0,
  'another member reads nothing of it');
reset role;

-- Sent to the direction ------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  'P0001', 'terms_to_check', 'PO''s terms are checked first');
reset role;
update public.deal_call_proposals set status = 'dismissed', settled_at = now()
 where deal_id = pg_temp.id_of('d1');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  '42501', 'forbidden', 'the project''s owner does not write the memo');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  'the negotiator sends the deal memo to the direction');
select throws_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  'P0001', 'memo_submitted', 'once while the direction has it');
reset role;
select is(((pg_temp.memo()).number, (pg_temp.memo()).status, (pg_temp.memo()).submitted_at is not null),
  (1, 'draft'::text, true), 'memo n°1, to validate');
select is(pg_temp.at(), 'negotiation/-', 'the deal stays in negotiation');
select is(pg_temp.told('director', 'deal_memo_submitted'), 1, 'the direction is told');

select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.validate_deal_memo((pg_temp.memo()).id) $$,
  '42501', 'forbidden', 'the negotiator does not validate it');
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.request_deal_memo_changes((pg_temp.memo()).id, 'Viser 60 %') $$,
  'the direction asks for changes');
reset role;
select is(pg_temp.at(), 'negotiation/-', 'still in negotiation');
select is(pg_temp.told('glen', 'deal_memo_changes_requested'), 1, 'back to the negotiator');

select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  'he sends the next version');
reset role;
select is((pg_temp.memo()).number, 2, 'memo n°2');
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.validate_deal_memo((pg_temp.memo()).id) $$,
  'the direction validates it');
reset role;
select is(pg_temp.at(), 'agreement/validated', 'validated: the accord de principe');
select is(pg_temp.told('owner', 'deal_memo_validated'), 0,
  'the project''s owner is not asked to send it');
select is(pg_temp.told('owner', 'deal_agreement_validated'), 1,
  'she is told the accord is validated (place au contrat)');
select is(pg_temp.told('glen', 'deal_memo_validated'), 1, 'the negotiator too');

-- « Je l'ai envoyé autrement » ---------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, 'whatsapp',
    current_date) $$, '42501', 'forbidden', 'the project''s owner does not send what the negotiator sends');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, null,
    current_date) $$, '22023', 'sent_channel_required', 'by where is said');
select throws_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, 'whatsapp',
    null) $$, '22023', 'sent_on_required', 'and when');
select throws_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, 'whatsapp',
    current_date + 3) $$, '22023', 'sent_on_future', 'never in the future');
select throws_ok($$ select public.record_deal_memo_sent((pg_temp.memo()).id, null) $$,
  '22023', 'sent_channel_required', 'the former gesture says nothing of how: refused for PDS''s memo');
select lives_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, 'whatsapp',
    public.paris_today(), 'Yanis Belkacem') $$, 'the negotiator notes he sent it by WhatsApp');
select throws_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, 'in_person',
    public.paris_today()) $$, 'P0001', 'memo_sent', 'once');
select throws_ok($$ select public.remind_deal_memo((pg_temp.memo()).id) $$,
  'P0001', 'memo_not_mailed', 'no reminder of a memo not sent by e-mail');
reset role;
select is(pg_temp.at(), 'agreement/validated',
  'sent another way, nothing is validated by it: the answer is awaited');
select is(((pg_temp.memo()).sent_channel, (pg_temp.memo()).sent_on), ('whatsapp'::text, public.paris_today()),
  'how and when are kept');

-- The answer: a request for changes, then the next version, without a loop -------------------
select pg_temp.act_as(pg_temp.id_of('other_pm'));
select throws_ok($$ select public.record_deal_memo_reply((pg_temp.memo('d1')).id, 'confirmed') $$,
  'P0002', null, 'another member never notes it');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.record_deal_memo_reply((pg_temp.memo()).id, 'changes_requested', ' ') $$,
  '22023', 'reason_required', 'a request for changes says what');
select throws_ok($$ select public.record_deal_memo_reply((pg_temp.memo()).id, 'confirmed', null, 'mail') $$,
  'P0001', 'no_reply_mail', 'confirmed from a mail only when one came');
select lives_ok($$ select public.record_deal_memo_reply((pg_temp.memo()).id, 'changes_requested',
    'On avait parlé de 55/45, BOBYTO apporte le clip.') $$,
  'the negotiator notes the counterpart asks for a change');
reset role;
select is(pg_temp.at(), 'negotiation/-', 'back to the negotiation');
select is((select reason || ' · ' || (detail ->> 'from') from public.deal_events
            where deal_id = pg_temp.id_of('d1') and kind = 'stage' and to_stage = 'negotiation'
              and detail ->> 'reply' = 'changes_requested'),
  'On avait parlé de 55/45, BOBYTO apporte le clip. · Yanis Belkacem',
  'her request kept, signed with her name');
select is(pg_temp.told('director', 'deal_memo_replied'), 1, 'the direction is told');
select is(pg_temp.told('glen', 'deal_memo_replied'), 0, 'never its author (the sender)');
select is((select count(*)::int from public.deal_events where deal_id = pg_temp.id_of('d1')
            and kind = 'agreement_refused'), 0, 'never as a refusal of the direction');

select pg_temp.act_as(pg_temp.id_of('glen'));
select public.set_deal_term(pg_temp.id_of('d1'), 'royalties', '{"units": 450000}', 'confirmed');
select lives_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  'the new version goes to the direction');
reset role;
select is((pg_temp.memo()).number, 3, 'as memo n°3');
select pg_temp.act_as(pg_temp.id_of('director'));
select public.validate_deal_memo((pg_temp.memo()).id);
reset role;
select is(pg_temp.at(), 'agreement/validated', 'validated: the accord de principe again');

-- By e-mail, the daily reminders -------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.record_deal_memo_mailed((pg_temp.memo()).id, 'yanis@b2.fr',
    'Yanis Belkacem', null, 'Récapitulatif', '{"to": ["yanis@b2.fr"]}', true) $$,
  '22023', 'reminders_need_mail', 'reminders follow the mail''s thread');
select lives_ok($$ select public.record_deal_memo_mailed((pg_temp.memo()).id,
    'yanis@b2.fr · copie à glen@pds.test', 'Yanis Belkacem', '<memo3@pds>', 'Récapitulatif',
    '{"to": ["yanis@b2.fr"], "cc": ["glen@pds.test"]}', true) $$,
  'the negotiator sends it by e-mail, a reminder each day');
reset role;
select is(pg_temp.at(), 'agreement/validated', 'sent: the answer is awaited');
select is(pg_temp.told('director', 'deal_memo_sent'), 2, 'the direction is told of each sending');

select pg_temp.as_cron();
select is((select count(*)::int from public.due_deal_memo_reminders()
            where memo_id = (pg_temp.memo()).id), 0, 'never reminded the day it left');
reset role;
update public.deal_memos set sent_at = now() - interval '2 days' where id = (pg_temp.memo()).id;
select pg_temp.as_cron();
select is((select (message_id, subject, reminder_count) from public.due_deal_memo_reminders()
            where memo_id = (pg_temp.memo()).id),
  ('<memo3@pds>'::text, 'Récapitulatif'::text, 0), 'due the next days, with its thread');
select ok(public.record_deal_memo_auto_reminder((pg_temp.memo()).id), 'the cron reminds');
select ok(not public.record_deal_memo_auto_reminder((pg_temp.memo()).id), 'once a day');
select is((select count(*)::int from public.due_deal_memo_reminders()
            where memo_id = (pg_temp.memo()).id), 0, 'no longer due today');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.due_deal_memo_reminders() $$, '42501', null,
  'a member never reads the cron''s list');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.remind_deal_memo((pg_temp.memo()).id) $$, '42501', 'forbidden',
  'the project''s owner does not remind in the negotiator''s place');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.remind_deal_memo((pg_temp.memo()).id) $$, 'the negotiator reminds by hand');
reset role;
select is((pg_temp.memo()).reminder_count, 2, 'reminders counted');

update public.deal_memos set reminder_count = 6, reminded_at = now() - interval '1 day'
 where id = (pg_temp.memo()).id;
select pg_temp.as_cron();
select ok(public.record_deal_memo_auto_reminder((pg_temp.memo()).id), 'the 7th reminder');
reset role;
select is(((pg_temp.memo()).reminder_count, (pg_temp.memo()).reminders_done_at is not null), (7, true),
  'the last one');
select is(pg_temp.told('glen', 'deal_memo_reminders_done'), 1, 'the sender is told');
update public.deal_memos set reminded_at = now() - interval '1 day' where id = (pg_temp.memo()).id;
select pg_temp.as_cron();
select is((select count(*)::int from public.due_deal_memo_reminders()
            where memo_id = (pg_temp.memo()).id), 0, 'never an 8th');
reset role;
update public.deal_memos set reminder_count = 1, reminders_done_at = null where id = (pg_temp.memo()).id;

-- The answer by e-mail, PO's reading, a person confirms ------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.receive_deal_memo_reply(pg_temp.id_of('d1'), '<r1@b2>', 'yanis@b2.fr',
    now(), 'C''est bon', 'confirmed', 'C''est bon') $$, '42501', null,
  'a member never files an answer as if it came by e-mail');
reset role;
select pg_temp.as_cron();
select isnt(public.receive_deal_memo_reply(pg_temp.id_of('d1'), '<r1@b2>', 'Yanis <yanis@b2.fr>',
    now() - interval '1 hour',
    'Bonjour Lina, C''est bon pour nous, c''est bien ce qu''on a dit avec Glen. Yanis',
    'confirmed', 'C''est bon pour nous, c''est bien ce qu''on a dit avec Glen.'), null,
  'the answer is filed in the deal');
select is(public.receive_deal_memo_reply(pg_temp.id_of('d1'), '<r1@b2>', 'yanis@b2.fr', now(), 'x'), null,
  'once per Message-ID');
select isnt(public.receive_deal_memo_reply(pg_temp.id_of('d1'), '<r2@b2>', 'yanis@b2.fr', now(),
    'Merci, à bientôt.', 'changes_requested', 'On veut 55/45'), null, 'another mail is filed too');
select is((select count(*)::int from public.due_deal_memo_reminders()
            where memo_id = (pg_temp.memo()).id), 0, 'an answer received stops the reminders');
reset role;
select is((select read_kind from public.deal_memo_reply_mails where message_id = '<r1@b2>'), 'confirmed',
  'PO''s reading is kept with its exact quote');
select is((select (read_kind, read_quote) from public.deal_memo_reply_mails where message_id = '<r2@b2>'),
  (null::text, null::text), 'a quote not found word for word is no reading');
select is(pg_temp.at(), 'agreement/validated', 'a mail changes no stage');
select is(pg_temp.told('owner', 'deal_memo_reply_received'), 0, 'not the project''s owner');
select is(pg_temp.told('glen', 'deal_memo_reply_received'), 2,
  'the negotiator (its sender), once a mail');

select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.record_deal_memo_reply((pg_temp.memo()).id, 'confirmed', null, 'mail') $$,
  'the negotiator confirms what PO read');
select throws_ok($$ select public.record_deal_memo_reply((pg_temp.memo()).id, 'confirmed') $$,
  'P0001', 'memo_not_waiting', 'once');
reset role;
select is(pg_temp.at(), 'contracting/validated', 'confirmed: the contract comes next');
select is((pg_temp.memo()).reply_mail_id,
  (select id from public.deal_memo_reply_mails where message_id = '<r2@b2>'),
  'from the latest mail received');

-- Written by the direction; « Changer d'étape » ----------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d2')) $$,
  'the direction writes a memo herself');
reset role;
select is(((pg_temp.memo('d2')).status, pg_temp.at('d2')), ('validated'::text, 'agreement/validated'::text),
  'validated at once, the accord de principe validated');
select is(pg_temp.told('glen', 'deal_memo_validated', 'd2'), 1, 'its sender is told he may send it');
select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo('d2')).id, 'in_person',
    public.paris_today()) $$, 'without a project, the negotiator sends it');
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select public.set_deal_stage(pg_temp.id_of('d2'), 'negotiation');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.record_deal_memo_reply((pg_temp.memo('d2')).id, 'confirmed') $$,
  'P0001', 'memo_not_waiting', 'moved back by hand, the memo no longer waits for an answer');
select lives_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d2')) $$,
  'its next version goes to the direction');
reset role;
select is(((pg_temp.memo('d2')).number, pg_temp.at('d2')), (2, 'negotiation/-'::text),
  'as memo n°2, in negotiation');

select * from finish();
rollback;
