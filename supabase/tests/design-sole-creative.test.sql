-- The project's only creative opens the Conception herself (P15). Run with `supabase test db`.
begin;
select plan(4);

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

insert into ids values
  ('director', pg_temp.new_user('director-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('owner', pg_temp.new_user('owner-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('creative', pg_temp.new_user('creative-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('other', pg_temp.new_user('other-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('creative', 'creative_director'), ('other', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'creative', 'other');

-- The director creates the project with its creative, the owner accepts.
select pg_temp.act_as((select id from ids where name = 'director'));
insert into ids select 'project', public.create_project((select id from ids where name = 'org'),
  'DS ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project((select id from ids where name = 'project'),
  (select id from ids where name = 'owner_person'));
select public.add_project_creative((select id from ids where name = 'project'),
  (select id from ids where name = 'creative_person'));
reset role;
select pg_temp.act_as((select id from ids where name = 'owner'));
select public.respond_to_assignment((select id from ids where name = 'a1'), 'accepted');
reset role;
insert into ids select d.key, s.id
  from public.project_stages s
  join public.stage_definitions d on d.id = s.stage_definition_id
 where s.project_id = (select id from ids where name = 'project')
   and d.key in ('framing', 'launch_strategy', 'design');

create function pg_temp.org() returns uuid language sql as $$ select id from ids where name = 'org' $$;
create function pg_temp.prj() returns uuid language sql as $$ select id from ids where name = 'project' $$;
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.org(), pg_temp.prj(), pg_temp.id_of(text) to authenticated;

-- The Strategy is written (as postgres, its own rules are tested elsewhere).
with l as (
  insert into public.levers (organization_id, project_id, label, family, state)
  values (pg_temp.org(), pg_temp.prj(), 'Clip', 'creation_content', 'selected') returning id)
insert into ids select 'lever', id from l;
with d as (
  insert into public.strategy_deliverables (organization_id, project_id, lever_id, title)
  values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('lever'), 'Cover') returning id)
insert into ids select 'deliverable', id from d;

-- P15: the only creative of the project opens the Conception herself.
select pg_temp.act_as(pg_temp.id_of('creative'));
select throws_ok($$ select public.choose_design_start(pg_temp.prj(), 'direct') $$,
                 'P0001', 'previous_stage_not_validated', 'not before a validated Strategy');
reset role;
update public.project_stages set state = 'validated'
 where id in (pg_temp.id_of('framing'), pg_temp.id_of('launch_strategy'));

select pg_temp.act_as(pg_temp.id_of('other'));
select throws_ok($$ select public.choose_design_start(pg_temp.prj(), 'direct') $$,
                 '42501', 'not_the_project_owner', 'another creative may not');
reset role;
select pg_temp.act_as(pg_temp.id_of('creative'));
select lives_ok($$ select public.choose_design_start(pg_temp.prj(), 'direct') $$,
                'the project''s only creative starts');
reset role;
select is((select person_id from public.design_assignments
            where project_id = pg_temp.prj() and scope = 'direction' and ended_at is null),
          pg_temp.id_of('creative_person'), 'and is its responsible créatif');

select * from finish();
rollback;
