-- Spécification PDS du 15/12/2026, § 5 et § 8 (supabase/migrations/20261215140101_split_drafts_adapter.sql):
-- adapter role, a draft under 100 % saved (what is left is never a line), above refused, the
-- sending still at 100 % exactly, and a reminder without a new version, not twice within 24 h.
-- Test data only.
begin;
select plan(11);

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
  pg_temp.id_of('org'), 'Piégée',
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

create function pg_temp.entries(p_shares text[]) returns jsonb language sql as $$
  select jsonb_build_array(
    jsonb_build_object('name', 'Mona Lys', 'role', 'adapter', 'share', p_shares[1]),
    jsonb_build_object('name', 'Sami Kader', 'role', 'composer', 'share', p_shares[2]),
    jsonb_build_object('name', 'Éditions Lumen', 'role', 'publisher', 'share', p_shares[3],
                       'contact_id', pg_temp.id_of('lumen'), 'represents', jsonb_build_array(1)))
$$;

select pg_temp.act_as(pg_temp.id_of('manager'));
insert into ids select 'v1', public.save_split_draft(pg_temp.id_of('project'), pg_temp.id_of('master'),
  pg_temp.entries(array['30', '30', '10']), null);
select is((select role from public.legal_split_entries
            where version_id = pg_temp.id_of('v1') and position = 1), 'adapter',
          'an adapter is a creator of the split');
select is((select sum(share) from public.legal_split_entries where version_id = pg_temp.id_of('v1')),
          70.0000::numeric, 'a draft under 100 % is saved as it is');
select is((select count(*)::int from public.legal_split_entries where version_id = pg_temp.id_of('v1')),
          3, 'what is left to give is never stored as a line');
select throws_ok(format($$ select * from public.propose_split_version(%L) $$, pg_temp.id_of('v1')),
                 'P0001', 'split_total_not_100', 'a draft under 100 % is not sent');
select throws_ok(format($$ select public.save_split_draft(%L, %L, pg_temp.entries(array['60', '40', '12.5']), null) $$,
                        pg_temp.id_of('project'), pg_temp.id_of('master')),
                 'P0001', 'split_total_over_100', 'a draft above 100 % is refused');
select is((select sum(share) from public.legal_split_entries where version_id = pg_temp.id_of('v1')),
          70.0000::numeric, 'the refused draft leaves the saved one as it was');

select is(public.save_split_draft(pg_temp.id_of('project'), pg_temp.id_of('master'),
            pg_temp.entries(array['45', '45', '10']), null),
          pg_temp.id_of('v1'), 'completed to 100 %, the same draft');
create temp table links (entry uuid, token text) on commit drop;
grant all on links to authenticated;
insert into links select p.entry_id, p.token from public.propose_split_version(pg_temp.id_of('v1')) p;

-- A reminder: same version, same link, traced; never twice within 24 hours.
create function pg_temp.pending_of(p_pos int) returns uuid language sql as $$
  select c.id from public.legal_split_confirmations c
    join public.legal_split_entries e on e.id = c.entry_id
   where e.version_id = pg_temp.id_of('v1') and e.position = p_pos and c.status = 'pending'
$$;
select lives_ok(format($$ select public.remind_split_confirmation(%L) $$, pg_temp.pending_of(1)),
                'a right holder who has not answered is reminded');
select is((select count(*)::int from public.legal_split_events
            where entry_id = (select entry_id from public.legal_split_confirmations
                               where id = pg_temp.pending_of(1))
              and kind = 'split.reminded'), 1, 'the reminder is in the split''s events');
select throws_ok(format($$ select public.remind_split_confirmation(%L) $$, pg_temp.pending_of(1)),
                 'P0001', 'split_reminder_too_soon', 'never two reminders within 24 hours');
select is((select count(*)::int from public.legal_split_versions v
             join public.legal_split_sheets s on s.id = v.sheet_id
            where s.master_id = pg_temp.id_of('master') and v.status = 'proposed'),
          1, 'a reminder makes no new version: the proposed one still waits');
reset role;

select * from finish();
rollback;
