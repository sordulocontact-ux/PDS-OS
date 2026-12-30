-- A contract model asked for a project moves that project's version when it is asked,
-- validated or refused (20261207180101); a model of the library moves every project once
-- validated, and is announced to whoever validates (20261230100101). Run with `supabase test db`.
begin;
select plan(14);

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
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;
-- The project's version, read as the database (no RLS).
create function pg_temp.version() returns bigint language sql security definer as $$
  select coalesce((select version from public.project_live where project_id = pg_temp.id_of('project')), 0) $$;
grant execute on function pg_temp.version() to authenticated;

insert into ids values
  ('director', pg_temp.new_user('trl-director-' || pg_temp.tag() || '@pds.test')),
  ('manager', pg_temp.new_user('trl-manager-' || pg_temp.tag() || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('manager', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select 'manager_person', person_id from public.accounts where id = pg_temp.id_of('manager');

select pg_temp.act_as(pg_temp.id_of('director'));
with a as (
  insert into public.artists (organization_id, name, relation)
  values (pg_temp.id_of('org'), 'Verre ' || pg_temp.tag(), 'collaboration')
  returning id)
insert into ids select 'artist', id from a;
insert into ids select 'master', public.create_master(pg_temp.id_of('org'), 'Verre clair',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'), 'role', 'main')));
insert into ids select 'project', public.create_project(pg_temp.id_of('org'),
  'Projet ' || pg_temp.tag(), 'music_release', array[pg_temp.id_of('master')],
  p_assignee_person_id => pg_temp.id_of('manager_person'), p_music_format => 'single');
reset role;

-- 1. The manager writes a model and asks it of the direction for a person of the project.
select pg_temp.act_as(pg_temp.id_of('manager'));
insert into ids select 'template', public.create_contract_template(
  pg_temp.id_of('org'), null, 'Contrat de musicien ' || pg_temp.tag(), 'other',
  array['musician'], null, 'Texte du modèle');
reset role;
insert into vars select 'v0', pg_temp.version()::text;
select pg_temp.act_as(pg_temp.id_of('manager'));
select public.request_contract_template(pg_temp.id_of('template'), pg_temp.id_of('project'),
  'contact:hugo', 'Hugo Lame');
reset role;
select ok(pg_temp.version() > (select v::bigint from vars where k = 'v0'),
  'asking a model for a person of a project moves the project''s version');
select ok((select tables ? 'contract_templates' from public.project_live
            where project_id = pg_temp.id_of('project')),
  'with the models stamped as the table that changed');

-- 2. The director refuses it, with its reason: the project moves again (the page reads
--    « Envoyer une nouvelle version du modèle » at once).
insert into vars select 'v1', pg_temp.version()::text;
select pg_temp.act_as(pg_temp.id_of('director'));
select public.set_contract_template_status(pg_temp.id_of('template'), 'retired',
  'La durée de cession manque');
reset role;
select ok(pg_temp.version() > (select v::bigint from vars where k = 'v1'),
  'refusing an asked model moves the project''s version');

-- 3. A model asked for no project moves none.
insert into vars select 'v2', pg_temp.version()::text;
select pg_temp.act_as(pg_temp.id_of('manager'));
insert into ids select 'free', public.create_contract_template(pg_temp.id_of('org'), null,
  'Modèle libre ' || pg_temp.tag(), 'other', array['musician'], null, 'Texte');
reset role;
select is(pg_temp.version(), (select v::bigint from vars where k = 'v2'),
  'a model of the library alone moves no project');

-- 3 bis. It is announced to whoever validates, once, without a project.
create function pg_temp.told() returns int language sql security definer as $$
  select count(*)::int from public.notifications n
    join public.accounts a on a.person_id = n.recipient_person_id
   where a.id = pg_temp.id_of('director') and n.kind = 'legal_template_to_validate'
     and n.subject_id = pg_temp.id_of('free') and n.project_id is null $$;
grant execute on function pg_temp.told() to authenticated;
select is(pg_temp.told(), 0, 'nobody is told by the creation alone');
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok(format($$ select public.announce_contract_template(%L) $$, pg_temp.id_of('free')),
  '42501', null, 'only its author announces a model');
reset role;
select pg_temp.act_as(pg_temp.id_of('manager'));
select lives_ok(format($$ select public.announce_contract_template(%L) $$, pg_temp.id_of('free')),
  'its author announces it');
select public.announce_contract_template(pg_temp.id_of('free'));
reset role;
select is(pg_temp.told(), 1, 'the director is told, once');

-- 3 ter. Validated, then withdrawn: the projects that may offer it are read again.
select pg_temp.act_as(pg_temp.id_of('director'));
select public.set_contract_template_status(pg_temp.id_of('free'), 'validated');
reset role;
select ok(pg_temp.version() > (select v::bigint from vars where k = 'v2'),
  'validating a model of the library moves the projects');
insert into vars select 'v3', pg_temp.version()::text;
select pg_temp.act_as(pg_temp.id_of('manager'));
select throws_ok(format($$ select public.announce_contract_template(%L) $$, pg_temp.id_of('free')),
  'P0001', 'template_wrong_status', 'a validated model is not announced');
select throws_ok(format($$ select public.announce_contract_template(%L) $$, pg_temp.id_of('template')),
  'P0001', 'template_wrong_status', 'nor one asked for a project');
select public.set_contract_template_status(pg_temp.id_of('free'), 'retired');
reset role;
select ok(pg_temp.version() > (select v::bigint from vars where k = 'v3'),
  'withdrawing it moves them too');
select ok(not has_function_privilege('anon',
  'public.announce_contract_template(uuid)', 'execute'), 'never without an account');

-- 4. Nobody runs the trigger's function by hand.
select ok(not has_function_privilege('authenticated',
  'public.contract_templates_request_live()', 'execute'),
  'the trigger function is not callable');

select * from finish();
rollback;
