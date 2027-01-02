-- Dérogation de contrat demandée par la responsable (20270102230101): the owner asks, the
-- direction grants (the waiver closes the request) or refuses with a reason; one open request
-- per participation; never over a signed contract. Run with `supabase test db`.
begin;
select plan(18);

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
  from (values ('director'), ('owner'), ('creative')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'creative');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Nadia'), ('Lou')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('nadia', 'Nadia'), ('lou', 'Lou')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

-- A collective: Nadia confirmed on title 1 (no contract), Lou proposed on
-- title 2; its creative director on the team. A simple project beside it.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'c1', public.create_collective_project(pg_temp.id_of('org'),
  'Mic ' || pg_temp.tag(), 'content', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_creative_person_ids => array[pg_temp.id_of('creative_person')],
  p_guest_artist_ids => array[pg_temp.id_of('nadia'), pg_temp.id_of('lou')]);
insert into ids select 'simple', public.create_project(pg_temp.id_of('org'), 'Contenu ' || pg_temp.tag(),
  'content', p_assignee_person_id => pg_temp.id_of('owner_person'));
reset role;
insert into ids select 'a_c1', id from public.project_assignments where project_id = pg_temp.id_of('c1');
insert into ids select 'a_simple', id from public.project_assignments where project_id = pg_temp.id_of('simple');
insert into ids select 't' || position, id from public.project_titles where project_id = pg_temp.id_of('c1');
insert into ids select 'p_nadia', id from public.title_participations where title_id = pg_temp.id_of('t1');
insert into ids select 'p_lou', id from public.title_participations where title_id = pg_temp.id_of('t2');
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a_c1'), 'accepted');
select public.respond_to_assignment(pg_temp.id_of('a_simple'), 'accepted');
select public.set_title_participation_status(pg_temp.id_of('p_nadia'), 'confirmed');
reset role;

create function pg_temp.ask(p_due date default null) returns uuid language sql as $$
  select public.request_participation_waiver(pg_temp.id_of('p_nadia'), 'release', 'Sortie calée', p_due)
$$;
grant execute on function pg_temp.ask(date) to authenticated;

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select pg_temp.ask() $$, '42501', 'forbidden', 'the direction does not ask itself');
reset role;
select pg_temp.act_as(pg_temp.id_of('creative'));
select throws_ok($$ select pg_temp.ask() $$, '42501', 'forbidden', 'a team member does not ask');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.request_participation_waiver(pg_temp.id_of('p_nadia'), 'release', ' ') $$,
  '23514', 'reason_required', 'a reason is required');
select throws_ok($$ select pg_temp.ask(current_date - 1) $$, '23514', 'due_in_past', 'never in the past');
select throws_ok($$ select public.request_participation_waiver(pg_temp.id_of('p_lou'), 'release', 'x') $$,
  'P0001', 'participation_not_confirmed', 'only a confirmed participation');
insert into ids select 'r1', pg_temp.ask();
select throws_ok($$ select public.request_participation_waiver(pg_temp.id_of('p_nadia'), 'shoot', 'x') $$,
  'P0001', 'request_open', 'one open request per contract, whatever the scope');
select throws_ok($$ insert into public.participation_waiver_requests (organization_id, project_id,
    participation_id, scope, reason, requested_by) values (pg_temp.id_of('org'), pg_temp.id_of('c1'),
    pg_temp.id_of('p_nadia'), 'shoot', 'x', pg_temp.id_of('owner_person')) $$,
  '42501', null, 'no direct write');
select throws_ok($$ select public.refuse_participation_waiver_request(pg_temp.id_of('r1'), 'non') $$,
  '42501', 'forbidden', 'the owner does not answer her own request');
reset role;
select is((select count(*)::int from public.notifications where kind = 'participation_waiver_requested'
            and project_id = pg_temp.id_of('c1') and recipient_person_id = pg_temp.id_of('director_person')),
  1, 'the direction is told');

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.refuse_participation_waiver_request(pg_temp.id_of('r1'), ' ') $$,
  '23514', 'reason_required', 'a refusal says why');
select lives_ok($$ select public.refuse_participation_waiver_request(pg_temp.id_of('r1'), 'Signez d''abord') $$,
  'the direction refuses');
select throws_ok($$ select public.refuse_participation_waiver_request(pg_temp.id_of('r1'), 'encore') $$,
  'P0001', 'request_decided', 'once');
reset role;
select is((select count(*)::int from public.notifications where kind = 'participation_waiver_refused'
            and recipient_person_id = pg_temp.id_of('owner_person')), 1, 'the owner is told');

select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select 'r2', pg_temp.ask(current_date + 7);
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.grant_participation_waiver(pg_temp.id_of('p_nadia'), 'release', 'Sortie calée', current_date + 7) $$,
  'the direction grants');
reset role;
select is((select status from public.participation_waiver_requests where id = pg_temp.id_of('r2')),
  'granted', 'the waiver answers the request');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select pg_temp.ask() $$, 'P0001', 'waiver_open', 'nothing to ask while a waiver holds');
reset role;

-- A signed contract: nothing to waive.
insert into public.contracts (organization_id, title, type, status, signed_on, project_id, owner_person_id)
values (pg_temp.id_of('org'), 'Participation ' || pg_temp.tag(), 'other', 'signed', current_date,
        pg_temp.id_of('c1'), pg_temp.id_of('owner_person'));
alter table public.title_participations disable trigger b_agreement_before_contract;
update public.title_participations
   set contract_id = (select id from public.contracts where title = 'Participation ' || pg_temp.tag())
 where id = pg_temp.id_of('p_nadia');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.request_participation_waiver(pg_temp.id_of('p_nadia'), 'shoot', 'x') $$,
  'P0001', 'contract_signed', 'never over a signed contract');
reset role;
select ok(not has_function_privilege('anon', 'public.request_participation_waiver(uuid,text,text,date)', 'execute'),
  'nothing for anonymous visitors');

select * from finish();
rollback;
