-- Nouveau processus PDS MIC (Ibé 02/12/2026, 20261204100101): the negotiator sends the memo
-- (else the project's owner), the shoot and the deals' deadlines of a project, the
-- transmission of participations to a negotiator (one grouped notification), the outcome
-- of a stopped deal, the daily reminders of the deadlines.
-- Run with `supabase test db`.
begin;
select plan(43);

-- Fixtures (as deal-negotiation-call.test.sql) ------------------------------------------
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
-- Whose rights a definer function reads, without leaving postgres (for the functions
-- revoked from authenticated).
create function pg_temp.claims_of(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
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
  from (values ('director'), ('owner'), ('other_pm'), ('glen'), ('thibault'), ('creative')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other_pm', 'project_manager'), ('glen', 'business_manager'),
               ('thibault', 'business'), ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'other_pm', 'glen', 'thibault', 'creative');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated, service_role;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated, service_role;
-- The notifications of a kind a person received (as postgres).
create function pg_temp.told(p_who text, p_kind text) returns integer language sql as $$
  select count(*)::int from public.notifications
   where recipient_person_id = pg_temp.id_of(p_who || '_person') and kind = p_kind $$;
create function pg_temp.deal_of(p_part text) returns uuid language sql as $$
  select id from public.deals where participation_id = pg_temp.id_of(p_part)
   order by (stage = 'abandoned'), created_at desc limit 1 $$;
grant execute on function pg_temp.deal_of(text) to authenticated, service_role;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Nadia'), ('Lou'), ('Sam'), ('Kim')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('nadia', 'Nadia'), ('lou', 'Lou'), ('sam', 'Sam'), ('kim', 'Kim'))
         as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

-- A collective run by « owner », four guests; Lou's deal already given to Thibault.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'm1', public.create_master(pg_temp.id_of('org'), 'Un ' || pg_temp.tag(),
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
  (select id from public.project_titles where project_id = pg_temp.id_of('c1')), pg_temp.id_of(a))
  from (values ('nadia'), ('lou'), ('sam'), ('kim')) as v (a);
insert into ids select v.a || '_p', tp.id
  from (values ('nadia'), ('lou'), ('sam'), ('kim')) as v (a)
  join public.title_participations tp
    on tp.project_id = pg_temp.id_of('c1') and tp.artist_id = pg_temp.id_of(v.a);
select public.create_deal(p_participation_id => pg_temp.id_of('lou_p'),
                          p_assignee_person_id => pg_temp.id_of('thibault_person'));
reset role;
update public.title_participations set status = 'declined' where id = pg_temp.id_of('kim_p');

-- 1. The memo's sender -----------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select is((select (sender_person_id, can_send) from public.read_deal_memo_circuits(
             array[pg_temp.deal_of('lou_p')])),
  (pg_temp.id_of('thibault_person'), false), 'the negotiator sends the memo, not the owner');
reset role;

-- 2. The shoot and the deadlines ----------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.set_project_deal_schedule(pg_temp.id_of('c1'), current_date + 40) $$,
  'the project''s owner sets the shoot');
select is((select (shoot_on, deals_due_offset_days, contracts_due_offset_days) from public.projects
            where id = pg_temp.id_of('c1')),
  (current_date + 40, null::integer, null::integer), 'the deadlines keep their default');
select throws_ok($$ select public.set_project_deal_schedule(pg_temp.id_of('c1'), current_date + 40, 7, 7) $$,
  '22023', 'schedule_order', 'the accords before the contracts');
select throws_ok($$ select public.set_project_deal_schedule(pg_temp.id_of('c1'), null, 20) $$,
  '22023', 'shoot_required', 'no deadline without a shoot');
select throws_ok($$ update public.projects set shoot_on = current_date where id = pg_temp.id_of('c1') $$,
  '42501', null, 'never written directly');
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.set_project_deal_schedule(pg_temp.id_of('c1'), current_date + 30, 20, 5) $$,
  'the direction sets them too');
reset role;
select is((select (deals_due_offset_days, contracts_due_offset_days) from public.projects
            where id = pg_temp.id_of('c1')), (20, 5), 'the offsets chosen are kept');
select pg_temp.act_as(pg_temp.id_of('other_pm'));
select throws_ok($$ select public.set_project_deal_schedule(pg_temp.id_of('c1'), current_date + 9) $$,
  '42501', 'forbidden', 'another project manager does not');
reset role;
select pg_temp.act_as(pg_temp.id_of('thibault'));
select throws_ok($$ select public.set_project_deal_schedule(pg_temp.id_of('c1'), current_date + 9) $$,
  '42501', 'forbidden', 'nor a negotiator');
select is((select (shoot_on, deals_due_offset_days) from public.read_deal_project_schedules(
             array[pg_temp.id_of('c1')])), (current_date + 30, 20),
  'a negotiator reads the schedule of a project he negotiates a deal of');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select is((select count(*)::int from public.read_deal_project_schedules(array[pg_temp.id_of('c1')])), 0,
  'not of a project he has no deal of');
reset role;

-- 3. The transmission ------------------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.transmit_participations(pg_temp.id_of('c1'),
  array[pg_temp.id_of('nadia_p')], pg_temp.id_of('glen_person'), current_date + 9) $$,
  'P0002', 'project_not_found', 'the negotiator does not transmit to himself');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.transmit_participations(pg_temp.id_of('c1'), '{}',
  pg_temp.id_of('glen_person'), current_date + 9) $$,
  '22023', 'participations_required', 'at least one artist');
select throws_ok($$ select public.transmit_participations(pg_temp.id_of('c1'),
  array[pg_temp.id_of('nadia_p')], pg_temp.id_of('creative_person'), current_date + 9) $$,
  '22023', 'assignee_cannot_negotiate', 'to a member who negotiates');
select throws_ok($$ select public.transmit_participations(pg_temp.id_of('c1'),
  array[pg_temp.id_of('nadia_p')], pg_temp.id_of('glen_person'), null) $$,
  '22023', 'due_on_required', 'with a date');
select throws_ok($$ select public.transmit_participations(pg_temp.id_of('c1'),
  array[pg_temp.id_of('nadia_p')], pg_temp.id_of('glen_person'), current_date - 10) $$,
  '22023', 'due_on_past', 'never past');
select throws_ok($$ select public.transmit_participations(pg_temp.id_of('c1'),
  array[pg_temp.id_of('nadia_p'), pg_temp.id_of('kim_p')], pg_temp.id_of('glen_person'),
  current_date + 9) $$,
  'P0001', 'participation_not_in_play', 'an artist who declined is not transmitted (nothing is)');
-- Nadia's deal was opened when she was added (20261212100101), its date following the shoot
-- (S-3 of « current_date + 40 », then 20 days before « current_date + 30 »).
select is((select due_on from public.deals
            where participation_id = pg_temp.id_of('nadia_p') and stage <> 'abandoned'),
  current_date + 10, 'all or nothing: her deal keeps the date of the accords');
select is(public.transmit_participations(pg_temp.id_of('c1'),
  array[pg_temp.id_of('nadia_p'), pg_temp.id_of('lou_p'), pg_temp.id_of('nadia_p')],
  pg_temp.id_of('glen_person'), current_date + 9, 'Les trois premiers à appeler cette semaine'),
  2, 'the owner transmits two artists: two deals');
reset role;
select is((select array_agg((assignee_person_id = pg_temp.id_of('glen_person')) and due_on = current_date + 9)
             from public.deals where id in (pg_temp.deal_of('nadia_p'), pg_temp.deal_of('lou_p'))),
  array[true, true], 'each given to the negotiator, with its date');
select is((select count(*)::int from public.deals where participation_id = pg_temp.id_of('lou_p')), 1,
  'the live deal is taken, never doubled');
select is((select count(*)::int from public.deal_events
            where deal_id in (pg_temp.deal_of('nadia_p'), pg_temp.deal_of('lou_p'))
              and kind = 'transmitted' and reason = 'Les trois premiers à appeler cette semaine'),
  2, 'the note in each journal');
select is(pg_temp.told('glen', 'deals_transmitted'), 1, 'one grouped notification to the negotiator');
select is((select (project_id, subject_id) from public.notifications
            where recipient_person_id = pg_temp.id_of('glen_person') and kind = 'deals_transmitted'),
  (pg_temp.id_of('c1'), pg_temp.id_of('c1')), 'its subject is the project');
select is(pg_temp.told('glen', 'deal_assigned'), 0, 'never one per deal');
select pg_temp.act_as(pg_temp.id_of('glen'));
select is((select count(*)::int from public.deals where project_id = pg_temp.id_of('c1')), 2,
  'the negotiator reads the deals transmitted');
reset role;
select pg_temp.claims_of(pg_temp.id_of('glen'));
select ok((select bool_and(public.can_plan_negotiation_call(d)) from public.deals d
            where d.project_id = pg_temp.id_of('c1')
              and d.assignee_person_id = pg_temp.id_of('glen_person')), 'and plans their calls');
select pg_temp.claims_of(pg_temp.id_of('owner'));
select ok((select not bool_or(public.can_plan_negotiation_call(d)) from public.deals d
            where d.project_id = pg_temp.id_of('c1')), 'the project''s owner never');
select pg_temp.act_as(pg_temp.id_of('owner'));
select is((select sender_person_id from public.read_deal_memo_circuits(
             array[pg_temp.deal_of('lou_p')])), pg_temp.id_of('glen_person'),
  'the memo follows the new negotiator');
reset role;

-- 4. The outcome of a stopped deal -----------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.abandon_deal(pg_temp.deal_of('nadia_p'), null, 'other') $$,
  '22023', 'reason_required', '« Autre » says why');
select throws_ok($$ select public.abandon_deal(pg_temp.deal_of('nadia_p'), null, 'lost') $$,
  '22023', 'invalid_outcome', 'one of the four outcomes');
select lives_ok($$ select public.abandon_deal(pg_temp.deal_of('nadia_p'), null, 'no_answer') $$,
  '« Sans réponse » needs no reason');
reset role;
select is((select (stage, outcome, abandon_reason) from public.deals
            where participation_id = pg_temp.id_of('nadia_p')),
  ('abandoned'::text, 'no_answer'::text, null::text), 'stopped, its outcome kept');
select is((select detail ->> 'outcome' from public.deal_events
            where deal_id = pg_temp.deal_of('nadia_p') and kind = 'abandoned'),
  'no_answer', 'in its journal too');
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select 'sam_d', public.create_deal(p_participation_id => pg_temp.id_of('sam_p'),
  p_assignee_person_id => pg_temp.id_of('glen_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select lives_ok($$ select public.abandon_deal(pg_temp.id_of('sam_d'), 'Budget trop serré') $$,
  'the former gesture (a reason only) still stops a deal');
reset role;
select is((select (outcome, abandon_reason) from public.deals where id = pg_temp.id_of('sam_d')),
  ('other'::text, 'Budget trop serré'::text), 'as « Autre »');

-- 5. The daily reminders of the deadlines -----------------------------------------------------------
update public.deals set due_on = current_date + 1 where id = pg_temp.deal_of('lou_p');
select pg_temp.as_cron();
select ok(public.flag_deal_deadlines() >= 2, 'the cron tells the deadlines');
reset role;
select is((pg_temp.told('glen', 'deal_due_soon'), pg_temp.told('owner', 'deal_due_soon')), (1, 1),
  'a date in two days: the negotiator and the project''s owner');
select pg_temp.as_cron();
select public.flag_deal_deadlines();
reset role;
select is(pg_temp.told('glen', 'deal_due_soon'), 1, 'once a day');
update public.deals set due_on = current_date - 1, due_notified_on = current_date - 1
 where id = pg_temp.deal_of('lou_p');
select pg_temp.as_cron();
select public.flag_deal_deadlines();
reset role;
select is((pg_temp.told('glen', 'deal_overdue'), pg_temp.told('owner', 'deal_overdue')), (1, 1),
  'a date past: told again the next day');
select is(pg_temp.told('owner', 'project_contracts_due'), 0,
  'the contracts are not yet due (a shoot in 30 days)');
update public.projects set shoot_on = current_date + 3 where id = pg_temp.id_of('c1');
select pg_temp.as_cron();
select public.flag_deal_deadlines();
select public.flag_deal_deadlines();
reset role;
select is(pg_temp.told('owner', 'project_contracts_due'), 1,
  'from S-1, the contracts not all signed: the project''s owner, once a day');

select * from finish();
rollback;
