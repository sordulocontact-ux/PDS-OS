
-- Réseau : l'icône ou l'image d'une liste (…20261212110101, réunion avec Ibé
-- du 09/12/2026): set_network_list_look, its author alone; a picture replaces
-- the icon and stays under its own list's folder of the bucket. Run with
-- `supabase test db`.
begin;
select plan(13);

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
  ('alize', pg_temp.new_user('alize-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('creative', pg_temp.new_user('creative-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('waiting', pg_temp.new_user('waiting-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('alize', 'project_manager'),
               ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'alize', 'creative', 'waiting');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;
-- The people of a list, by fixture name, sorted.
create function pg_temp.people(p_list uuid) returns text[] language sql as $$
  select array_agg(ids.name order by ids.name)
    from public.network_list_contacts c join ids on ids.id = c.contact_id
   where c.list_id = p_list $$;
grant execute on function pg_temp.people(uuid) to authenticated;
create function pg_temp.list(p text) returns public.network_lists language sql as $$
  select * from public.network_lists where id = pg_temp.id_of(p) $$;
grant execute on function pg_temp.list(text) to authenticated;


-- Two lists: alize's (private), the director's (shared).
select pg_temp.act_as(pg_temp.id_of('alize'));
insert into vars select 'mine', public.create_network_list(pg_temp.id_of('org'), 'Mine ' || pg_temp.tag(), false)::text;
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
insert into vars select 'team', public.create_network_list(pg_temp.id_of('org'), 'Team ' || pg_temp.tag(), true)::text;
reset role;
create function pg_temp.vid(k text) returns uuid language sql as $$ select v::uuid from vars where k = $1 $$;
grant execute on function pg_temp.vid(text) to authenticated;
create function pg_temp.img(p_list uuid) returns text language sql as $$
  select pg_temp.id_of('org')::text || '/lists/' || p_list::text || '/a.jpg' $$;
grant execute on function pg_temp.img(uuid) to authenticated;

select pg_temp.act_as(pg_temp.id_of('alize'));
select lives_ok($$ select public.set_network_list_look(pg_temp.vid('mine'), 'star', null) $$,
  'its author chooses an icon');
select is((select icon from public.network_lists where id = pg_temp.vid('mine')), 'star', 'it is kept');
select throws_ok($$ select public.set_network_list_look(pg_temp.vid('mine'), 'skull', null) $$,
  '22023', 'icon_unknown', 'an icon outside the series is refused');
select throws_ok($$ select public.set_network_list_look(pg_temp.vid('mine'), null, pg_temp.img(pg_temp.vid('team'))) $$,
  '22023', 'image_not_allowed', 'a picture of another list is refused');
select is(public.set_network_list_look(pg_temp.vid('mine'), 'star', pg_temp.img(pg_temp.vid('mine'))), null,
  'a first picture replaces nothing');
select is((select icon from public.network_lists where id = pg_temp.vid('mine')), null,
  'and the picture replaces the icon');
select is(public.set_network_list_look(pg_temp.vid('mine'), 'bolt', null),
  pg_temp.img(pg_temp.vid('mine')), 'an icon drops the picture and says which');
select throws_ok($$ update public.network_lists set icon = 'tag' where id = pg_temp.vid('mine') $$,
  '42501', null, 'the table is only read: no direct write');
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('network-pictures', pg_temp.img(pg_temp.vid('mine'))) $$,
  'the author puts the picture of her list in the bucket');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('network-pictures', pg_temp.img(pg_temp.vid('team'))) $$,
  '42501', null, 'but not under a list that is not hers');
reset role;

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.set_network_list_look(pg_temp.vid('mine'), 'heart', null) $$,
  'P0002', 'list_not_found', 'a list kept private is not found by others');
select lives_ok($$ select public.set_network_list_look(pg_temp.vid('team'), 'heart', null) $$,
  'the author of a shared list changes it');
reset role;
select pg_temp.act_as(pg_temp.id_of('alize'));
select throws_ok($$ select public.set_network_list_look(pg_temp.vid('team'), 'heart', null) $$,
  '42501', 'forbidden', 'a member of the team does not change another author''s list');
reset role;

select * from finish();
rollback;
