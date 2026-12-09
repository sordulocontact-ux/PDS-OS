-- Business module: the negotiation objective (…20261201130101). Written by
-- the project's owner (to validate) or the direction (validated at once);
-- nobody else writes it; the direction validates it or sends it back with a
-- reason; the negotiator reads it once validated, never the version to
-- validate; the ranges are checked; the notifications follow.
-- Run with `supabase test db`.
begin;
select plan(41);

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

create temp table ids (name text primary key, id uuid) on commit drop;
grant all on ids to authenticated;
create temp table vars (k text primary key, v text) on commit drop;
grant all on vars to authenticated;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);

insert into ids
select r.name, pg_temp.new_user(r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('other_pm'), ('glen'), ('creative')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other_pm', 'project_manager'), ('glen', 'business_manager'),
               ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'other_pm', 'glen', 'creative');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;
create function pg_temp.told(p_who text, p_kind text) returns integer language sql as $$
  select count(*)::int from public.notifications
   where recipient_person_id = pg_temp.id_of(p_who || '_person') and kind = p_kind
     and subject_id = pg_temp.id_of('d1') $$;
-- An objective: PDS 50 to 70 %, the given parties, no advance.
create function pg_temp.obj(p_parties jsonb default '[]', p_min int default 500000,
                            p_max int default 700000) returns jsonb language sql as $$
  select jsonb_build_object('pds_min', p_min, 'pds_max', p_max, 'parties', p_parties,
                            'advance_max_cents', null, 'credits', 'Nadia en featuring',
                            'why', 'Fait au studio de PDS') $$;
grant execute on function pg_temp.obj(jsonb, int, int) to authenticated;
create function pg_temp.party(p text, p_min int, p_max int) returns jsonb language sql as $$
  select jsonb_build_object('contact_id', pg_temp.id_of(p), 'min', p_min, 'max', p_max) $$;
grant execute on function pg_temp.party(text, int, int) to authenticated;
create function pg_temp.latest() returns public.deal_objectives language sql as $$
  select * from public.deal_objectives where deal_id = pg_temp.id_of('d1')
   order by number desc limit 1 $$;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Nadia')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('nadia', 'Nadia')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();
insert into public.network_contacts (organization_id, kind, name, roles)
select pg_temp.id_of('org'), 'person', v.label || ' ' || pg_temp.tag(), array[]::text[]
  from (values ('Seysey'), ('Raiito')) as v (label);
insert into ids
select lower(v.label), c.id
  from (values ('Seysey'), ('Raiito')) as v (label)
  join public.network_contacts c on c.name = v.label || ' ' || pg_temp.tag();

-- A collective launched and run by « owner », Nadia invited, her deal given to Glen.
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
  (select id from public.project_titles where project_id = pg_temp.id_of('c1')), pg_temp.id_of('nadia'));
reset role;
insert into ids select 'p1', id from public.title_participations where project_id = pg_temp.id_of('c1');
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select 'd1', public.create_deal(
  p_participation_id => pg_temp.id_of('p1'), p_assignee_person_id => pg_temp.id_of('glen_person'));
reset role;

-- Who writes -----------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj()) $$,
  '42501', 'forbidden', 'the negotiator does not write the objective');
reset role;
select pg_temp.act_as(pg_temp.id_of('other_pm'));
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj()) $$,
  'P0002', 'deal_not_found', 'another project manager does not reach the deal');
reset role;
select pg_temp.act_as(pg_temp.id_of('creative'));
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj()) $$,
  'P0002', 'deal_not_found', 'nor does a creative director');
reset role;

-- The ranges ------------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj('[]', 700000, 500000)) $$,
  '22023', 'objective_range_invalid', 'at least is never above the aim');
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj() - 'pds_max') $$,
  '22023', 'objective_range_invalid', 'each range is filled');
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj('[]', 500000, 1000001)) $$,
  '22023', 'objective_range_invalid', 'never above 100 %');
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'),
                      pg_temp.obj(jsonb_build_array(pg_temp.party('seysey', 200000, 100000)))) $$,
  '22023', 'objective_range_invalid', 'nor for a party');
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'),
                      pg_temp.obj(jsonb_build_array(pg_temp.party('seysey', 0, 100000),
                                                    pg_temp.party('seysey', 0, 100000)))) $$,
  '22023', 'objective_party_twice', 'a party appears once');
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'),
                      pg_temp.obj(jsonb_build_array(pg_temp.party('seysey', 300000, 400000),
                                                    pg_temp.party('raiito', 300000, 400000)))) $$,
  '22023', 'objective_over_full', 'the minimums together stay within 100 %');
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'),
                      pg_temp.obj(jsonb_build_array(jsonb_build_object('contact_id', gen_random_uuid(),
                                                                       'min', 0, 'max', 10)))) $$,
  '22023', 'objective_party_not_found', 'a party is a contact of the Réseau');
select throws_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'),
                      pg_temp.obj() || '{"advance_max_cents": 0}') $$,
  '22023', 'objective_advance_invalid', 'an advance at most is an amount');
select is((select count(*)::int from public.deal_objectives where deal_id = pg_temp.id_of('d1')), 0,
  'nothing written by a refused objective');

-- Written by the project's owner: to validate --------------------------------------
select lives_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'),
                     pg_temp.obj(jsonb_build_array(pg_temp.party('seysey', 100000, 200000)))) $$,
  'the project''s owner writes the objective');
select is((pg_temp.latest()).status, 'pending', 'written by her, it waits for the direction');
select is((select count(*)::int from public.deal_objective_parties
            where objective_id = (pg_temp.latest()).id), 1, 'with its other party');
select throws_ok($$ select public.decide_deal_objective(pg_temp.id_of('d1'), true) $$,
  '42501', 'forbidden', 'she does not validate it');
select throws_ok($$ insert into public.deal_objectives (organization_id, deal_id, number, status, pds_min, pds_max)
                    values (pg_temp.id_of('org'), pg_temp.id_of('d1'), 9, 'validated', 0, 10) $$,
  '42501', null, 'nobody writes an objective directly');
reset role;
select is(pg_temp.told('director', 'deal_objective_submitted'), 1, 'the direction is told');

select pg_temp.act_as(pg_temp.id_of('glen'));
select is((select count(*)::int from public.deal_objectives where deal_id = pg_temp.id_of('d1')), 0,
  'the negotiator does not read the objective to validate');
select is((select count(*)::int from public.deal_objective_parties), 0, 'nor its parties');
reset role;

-- Sent back with a reason ------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.decide_deal_objective(pg_temp.id_of('d1'), false, '  ') $$,
  '22023', 'reason_required', 'a modification asked needs its reason');
select lives_ok($$ select public.decide_deal_objective(pg_temp.id_of('d1'), false, 'Vise 75 %, le son est à nous') $$,
  'the direction asks for a modification');
select is(((pg_temp.latest()).status, (pg_temp.latest()).changes_reason)::text,
  ('changes_requested', 'Vise 75 %, le son est à nous')::text, 'sent back with its reason');
select throws_ok($$ select public.decide_deal_objective(pg_temp.id_of('d1'), true) $$,
  'P0001', 'objective_not_pending', 'nothing left to decide');
reset role;
select is(pg_temp.told('owner', 'deal_objective_changes_requested'), 1, 'the writer is told');

-- Answered, then validated ------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj('[]', 600000, 750000)) $$,
  'she answers with a new version');
select is(((pg_temp.latest()).number, (pg_temp.latest()).status)::text, (2, 'pending')::text,
  'the next version, to validate');
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.decide_deal_objective(pg_temp.id_of('d1'), true) $$,
  'the direction validates it');
select is((pg_temp.latest()).decided_by, pg_temp.id_of('director_person'), 'by her');
reset role;
select is(pg_temp.told('owner', 'deal_objective_validated'), 1, 'the writer is told');
select is(pg_temp.told('glen', 'deal_objective_validated'), 1, 'and the negotiator');

select pg_temp.act_as(pg_temp.id_of('glen'));
select is((select array_agg(number) from public.deal_objectives where deal_id = pg_temp.id_of('d1')),
  array[2], 'the negotiator reads the validated version only');
reset role;

-- Modified after its validation: to validate again, the validated one stays -------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj('[]', 650000, 800000)) $$,
  'a validated objective is modified by its writer');
select is((pg_temp.latest()).status, 'pending', 'its new version goes back to the direction');
select lives_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj('[]', 650000, 750000)) $$,
  'and again before any decision');
select is((select status from public.deal_objectives where deal_id = pg_temp.id_of('d1') and number = 3),
  'replaced', 'the version still pending is replaced');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select is((select array_agg(number) from public.deal_objectives where deal_id = pg_temp.id_of('d1')),
  array[2], 'the negotiator keeps the version in force meanwhile');
reset role;

-- Written by the direction: validated at once -------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.submit_deal_objective(pg_temp.id_of('d1'), pg_temp.obj()) $$,
  'the direction writes the objective');
select is(((pg_temp.latest()).status, (pg_temp.latest()).decided_by)::text,
  ('validated', pg_temp.id_of('director_person'))::text, 'validated at once');
select is((select status from public.deal_objectives where deal_id = pg_temp.id_of('d1') and number = 4),
  'replaced', 'replacing the version still pending');
reset role;
select is(pg_temp.told('glen', 'deal_objective_validated'), 2, 'the negotiator is told again');

select * from finish();
rollback;
