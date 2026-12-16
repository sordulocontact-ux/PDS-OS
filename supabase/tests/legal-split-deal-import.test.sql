-- Spécification PDS du 15/12/2026, § 1, § 5 et § 11 (supabase/migrations/20261215160101_split_entries_from_deal.sql):
-- a line taken from the artist's deal keeps « Issu du deal » (origin = 'deal') in its draft,
-- other lines none, any other origin refused; the content a person confirms (and its hash)
-- never carries it. Test data only.
begin;
select plan(6);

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
create function pg_temp.id_of(p_name text) returns uuid language sql as $$
  select id from ids where name = p_name
$$;
create temp table vars (k text primary key, v text) on commit drop;
grant all on vars to authenticated;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);

insert into ids values
  ('director', pg_temp.new_user('director-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('manager', pg_temp.new_user('manager-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('creative', pg_temp.new_user('creative-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('manager', 'project_manager'),
               ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select 'manager_person', person_id from public.accounts
 where id = pg_temp.id_of('manager');
insert into ids select 'director_person', person_id from public.accounts
 where id = pg_temp.id_of('director');
insert into ids select 'creative_person', person_id from public.accounts
 where id = pg_temp.id_of('creative');

-- A project owned by the manager, with one title, and another title outside it.
reset role;
insert into public.artists (organization_id, name, relation)
values (pg_temp.id_of('org'), 'Dioo ' || (select v from vars where k = 'tag'), 'signed');
insert into ids select 'artist', id from public.artists
 where name = 'Dioo ' || (select v from vars where k = 'tag');
select pg_temp.act_as(pg_temp.id_of('manager'));
insert into ids select 'master', public.create_master(
  pg_temp.id_of('org'), 'Verre test',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'))));
insert into ids select 'other_master', public.create_master(
  pg_temp.id_of('org'), 'Ailleurs',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'))));
reset role;
insert into public.projects (organization_id, title, type, music_format, owner_person_id)
values (pg_temp.id_of('org'), 'Projet ' || (select v from vars where k = 'tag'), 'music_release',
        'single', pg_temp.id_of('manager_person'));
insert into ids select 'project', id from public.projects
 where title = 'Projet ' || (select v from vars where k = 'tag');
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('master'), 1);

insert into public.network_contacts (organization_id, name, kind, roles)
values (pg_temp.id_of('org'), 'Lumen ' || (select v from vars where k = 'tag'), 'organization', '{publisher}');
insert into ids select 'lumen', id from public.network_contacts
 where name = 'Lumen ' || (select v from vars where k = 'tag');

create function pg_temp.entries(p_origin text) returns jsonb language sql as $$
  select jsonb_build_array(
    jsonb_build_object('name', 'Elsa Verne', 'role', 'author_composer', 'share', '60',
                       'origin', p_origin),
    jsonb_build_object('name', 'PDS Éditions', 'role', 'publisher', 'share', '15',
                       'house', true, 'represents', jsonb_build_array(1), 'origin', p_origin),
    jsonb_build_object('name', 'Sami Kader', 'role', 'composer', 'share', '25'))
$$;

select pg_temp.act_as(pg_temp.id_of('manager'));
insert into ids select 'v1', public.save_split_draft(pg_temp.id_of('project'), pg_temp.id_of('master'),
  pg_temp.entries('deal'), null);
select is((select array_agg(origin order by position) from public.legal_split_entries
            where version_id = pg_temp.id_of('v1')),
          array['deal', 'deal', null]::text[], 'the deal''s lines keep their origin, the others none');
select is((select count(*)::int from public.legal_split_entries
            where version_id = pg_temp.id_of('v1') and origin is not null and role = 'composer'),
          0, 'a line typed in the Juridique has no origin');
reset role;
select ok(public.split_version_content(pg_temp.id_of('v1'))::text not like '%origin%',
          'the content a person confirms does not carry the origin');
insert into vars select 'hash', public.split_content_hash(pg_temp.id_of('v1'));
select pg_temp.act_as(pg_temp.id_of('manager'));
select public.save_split_draft(pg_temp.id_of('project'), pg_temp.id_of('master'),
  pg_temp.entries(null), null);
reset role;
select is(public.split_content_hash(pg_temp.id_of('v1')), (select v from vars where k = 'hash'),
          'the same split with or without its origin has the same hash');
select is((select count(*)::int from public.legal_split_entries
            where version_id = pg_temp.id_of('v1') and origin is not null),
          0, 'saved again without it, no line says it came from the deal');
select pg_temp.act_as(pg_temp.id_of('manager'));
select throws_ok(format($$ select public.save_split_draft(%L, %L, pg_temp.entries('call'), null) $$,
                        pg_temp.id_of('project'), pg_temp.id_of('master')),
                 '23514', null, 'an origin other than the deal is refused');
reset role;

select * from finish();
rollback;
