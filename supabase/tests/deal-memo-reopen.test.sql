-- Business module: a deal memo written by PDS reopened to be modified
-- (…20261202170101, Sacha 02/12/2026: « même étant validé je voudrais
-- pouvoir modifier »). To validate, validated, sent and waiting: reopened by
-- whoever writes the deal, back to the negotiation, its next version n° + 1,
-- the reminders stopped; refused once the counterpart confirmed, to the
-- project's owner (she does not write the terms) and to another member. The
-- negotiator sends it (20261204100101). Run with `supabase test db`.
begin;
select plan(28);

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
create function pg_temp.memo(p_deal text default 'd1') returns public.deal_memos language sql as $$
  select * from public.deal_memos where deal_id = pg_temp.id_of(p_deal)
   order by number desc limit 1 $$;
grant execute on function pg_temp.memo(text) to authenticated, service_role;
create function pg_temp.at(p_deal text default 'd1') returns text language sql as $$
  select stage || '/' || coalesce(agreement_status, '-') from public.deals where id = pg_temp.id_of(p_deal) $$;
create function pg_temp.notified() returns integer language sql as $$
  select count(*)::int from public.notifications where subject_id = pg_temp.id_of('d1') $$;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Bobyto')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('bobyto', 'Bobyto')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

-- A collective run by « owner », Bobyto invited, his deal given to Glen.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'm1', public.create_master(pg_temp.id_of('org'), 'Bendo ' || pg_temp.tag(),
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')));
insert into ids select 'c1', public.create_project(pg_temp.id_of('org'), 'Mic ' || pg_temp.tag(),
  'music_release', array[pg_temp.id_of('m1')], p_music_format => 'single');
insert into ids select 'a_c1', public.transmit_project(pg_temp.id_of('c1'), pg_temp.id_of('owner_person'));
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

insert into public.calls (organization_id, deal_id, title, occurred_at)
values (pg_temp.id_of('org'), pg_temp.id_of('d1'), 'Call d1', now() - interval '1 hour');
select pg_temp.act_as(pg_temp.id_of('glen'));
select public.set_deal_stage(pg_temp.id_of('d1'), 'call_planned');
select public.set_deal_stage(pg_temp.id_of('d1'), 'negotiation');
select public.set_deal_term(pg_temp.id_of('d1'), 'royalties', '{"units": 500000}', 'confirmed');
reset role;

-- Not yet in its circuit ---------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select public.send_deal_memo_to_direction(pg_temp.id_of('d1'));
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select public.request_deal_memo_changes((pg_temp.memo()).id, 'Viser 60 %');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  'P0001', 'memo_not_reopenable', 'changes asked: already back to the negotiator');

-- To validate, reopened ----------------------------------------------------------------------
select public.send_deal_memo_to_direction(pg_temp.id_of('d1'));
reset role;
select is(((pg_temp.memo()).number, pg_temp.at()), (2, 'negotiation/-'::text), 'memo n°2, to validate');
select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  'the negotiator reopens the memo the direction has');
select throws_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  'P0001', 'memo_reopened', 'once');
reset role;
select is(((pg_temp.memo()).reopened_by, pg_temp.at()), (pg_temp.id_of('glen_person'), 'negotiation/-'::text),
  'marked modified by him, the deal in negotiation');
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.validate_deal_memo((pg_temp.memo()).id) $$,
  'P0001', 'memo_reopened', 'the direction no longer validates the version reopened');
select throws_ok($$ select public.request_deal_memo_changes((pg_temp.memo()).id, 'x') $$,
  'P0001', 'memo_reopened', 'nor asks for changes on it');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  'the next version goes to the direction');
reset role;
select is(((pg_temp.memo()).number, (pg_temp.memo()).status, (pg_temp.memo()).reopened_at is null),
  (3, 'draft'::text, true), 'as memo n°3, to validate');
select pg_temp.act_as(pg_temp.id_of('director'));
select public.validate_deal_memo((pg_temp.memo()).id);
reset role;
select is(pg_temp.at(), 'agreement/validated', 'validated: the accord de principe');

-- Validated, reopened before it leaves --------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  '42501', 'forbidden', 'the project''s owner does not write the memo, nor reopen it');
reset role;
select pg_temp.act_as(pg_temp.id_of('other_pm'));
select throws_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  'P0002', null, 'another member never reaches it');
reset role;
create temp table seen on commit drop as select pg_temp.notified() as n;
select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  'the negotiator reopens the validated memo');
reset role;
select is(pg_temp.at(), 'negotiation/-', 'back to the negotiation, the accord to be made again');
select is((select count(*)::int from public.deal_events where deal_id = pg_temp.id_of('d1')
            and kind in ('agreement_refused', 'memo')), 0,
  'never a refusal, never a memo photographed');
select is((select array_agg((detail ->> 'number')::int order by (detail ->> 'number')::int)
             from public.deal_events where deal_id = pg_temp.id_of('d1') and kind = 'memo_reopened'),
  array[2, 3], 'the journal says which memo');
select is(pg_temp.notified() - (select n from seen), 0, 'nobody is told');
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, 'whatsapp',
    public.paris_today()) $$, 'P0001', 'memo_not_sendable', 'the version reopened no longer leaves');
reset role;

-- Sent by e-mail and waiting, reopened: the reminders stop ------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.send_deal_memo_to_direction(pg_temp.id_of('d1')) $$,
  'the direction writes the next version herself');
reset role;
select is(((pg_temp.memo()).number, pg_temp.at()), (4, 'agreement/validated'::text),
  'memo n°4, validated at once');
select pg_temp.act_as(pg_temp.id_of('glen'));
select public.record_deal_memo_mailed((pg_temp.memo()).id, 'yanis@b2.fr', 'Yanis Belkacem', '<memo4@pds>',
  'Récapitulatif', '{"to": ["yanis@b2.fr"]}', true);
reset role;
update public.deal_memos set sent_at = now() - interval '2 days' where id = (pg_temp.memo()).id;
select pg_temp.as_cron();
select is((select count(*)::int from public.due_deal_memo_reminders()
            where memo_id = (pg_temp.memo()).id), 1, 'a reminder is due');
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  'the direction reopens the memo sent, waiting for the answer');
reset role;
select pg_temp.as_cron();
select is((select count(*)::int from public.due_deal_memo_reminders()
            where memo_id = (pg_temp.memo()).id), 0, 'the reminders stop');
select ok(not public.record_deal_memo_auto_reminder((pg_temp.memo()).id), 'the cron reminds no more');
select is(public.receive_deal_memo_reply(pg_temp.id_of('d1'), '<late@b2>', 'yanis@b2.fr', now(), 'OK'), null,
  'an answer to the version reopened is not filed on it');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.record_deal_memo_reply((pg_temp.memo()).id, 'confirmed') $$,
  'P0001', 'memo_not_waiting', 'nor noted');
reset role;

-- Confirmed: no longer reopened ----------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select public.send_deal_memo_to_direction(pg_temp.id_of('d1'));
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select public.record_deal_memo_sent_otherwise((pg_temp.memo()).id, 'whatsapp', public.paris_today());
select public.record_deal_memo_reply((pg_temp.memo()).id, 'confirmed');
reset role;
select is(pg_temp.at(), 'contracting/validated', 'confirmed: the contract comes next');
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.reopen_deal_memo((pg_temp.memo()).id) $$,
  'P0001', 'memo_not_reopenable', 'a memo confirmed by the counterpart is not reopened');
reset role;

select * from finish();
rollback;
