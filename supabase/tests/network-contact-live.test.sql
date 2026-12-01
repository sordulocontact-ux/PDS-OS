-- A contact of the Réseau moves the projects that read it, and an artist
-- page has one active contact (20261201100301). Run with `supabase test db`.
begin;
select plan(7);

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
  ('director', pg_temp.new_user('ncl-director-' || pg_temp.tag() || '@pds.test')),
  ('manager', pg_temp.new_user('ncl-manager-' || pg_temp.tag() || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('manager', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select 'manager_person', person_id from public.accounts where id = pg_temp.id_of('manager');

select pg_temp.act_as(pg_temp.id_of('director'));
with a as (
  insert into public.artists (organization_id, name, relation)
  values (pg_temp.id_of('org'), 'Bobyto ' || pg_temp.tag(), 'collaboration')
  returning id)
insert into ids select 'artist', id from a;
insert into ids select 'master', public.create_master(pg_temp.id_of('org'), 'Bendo',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'), 'role', 'main')));
insert into ids select 'project', public.create_project(pg_temp.id_of('org'),
  'Projet ' || pg_temp.tag(), 'music_release', array[pg_temp.id_of('master')],
  p_assignee_person_id => pg_temp.id_of('manager_person'), p_music_format => 'single');
insert into public.master_contributors (organization_id, master_id, name, role)
values (pg_temp.id_of('org'), pg_temp.id_of('master'), 'Seysey ' || pg_temp.tag(), 'composer');
insert into vars select 'v0', pg_temp.version()::text;
-- Each step as its own transaction: one version per project and transaction.
select set_config('pds.live_bumped', '', true);

-- 1. The artist added to the Réseau: the project moves, its table stamped.
insert into public.network_contacts (organization_id, kind, name, roles, artist_id)
values (pg_temp.id_of('org'), 'person', 'Bobyto ' || pg_temp.tag(), array['artist'], pg_temp.id_of('artist'));
insert into ids select 'contact', id from public.network_contacts where artist_id = pg_temp.id_of('artist');
select ok(pg_temp.version() > (select v::bigint from vars where k = 'v0'),
  'a contact standing for a title''s artist moves the project''s version');
select ok((select tables ? 'network_contacts' from public.project_live
            where project_id = pg_temp.id_of('project')),
  'with the Réseau stamped as the table that changed');

-- 2. A namesake of an unlinked credit moves it too.
reset role;
insert into vars select 'v1', pg_temp.version()::text;
select set_config('pds.live_bumped', '', true);
select pg_temp.act_as(pg_temp.id_of('director'));
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.id_of('org'), 'person', 'Seysey ' || pg_temp.tag(), array['beatmaker']);
select ok(pg_temp.version() > (select v::bigint from vars where k = 'v1'),
  'a namesake of a credit moves the project (« Homonyme à relier » at once)');

-- 3. An unrelated contact does not.
reset role;
insert into vars select 'v2', pg_temp.version()::text;
select set_config('pds.live_bumped', '', true);
select pg_temp.act_as(pg_temp.id_of('director'));
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.id_of('org'), 'person', 'Personne ' || pg_temp.tag(), array['musician']);
select is(pg_temp.version(), (select v::bigint from vars where k = 'v2'),
  'a contact no project reads moves none');

-- 4. One active contact per artist page.
select throws_ok($$ insert into public.network_contacts (organization_id, kind, name, roles, artist_id)
                    values (pg_temp.id_of('org'), 'person', 'Bobyto bis', array['artist'],
                            pg_temp.id_of('artist')) $$,
  'P0001', 'network_artist_taken', 'a second contact for the same artist is refused');
select throws_ok($$ update public.network_contacts set artist_id = pg_temp.id_of('artist')
                     where name = 'Personne ' || pg_temp.tag() $$,
  'P0001', 'network_artist_taken', 'nor linked to it afterwards');
reset role;
update public.network_contacts set archived_at = now() where id = pg_temp.id_of('contact');
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ insert into public.network_contacts (organization_id, kind, name, roles, artist_id)
                   values (pg_temp.id_of('org'), 'person', 'Bobyto ter', array['artist'],
                           pg_temp.id_of('artist')) $$,
  'once the first is archived, another may stand for the artist');

select * from finish();
rollback;
