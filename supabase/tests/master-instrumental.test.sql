-- « Instrumental » on a title (supabase/migrations/20261128190901_master_instrumental.sql):
-- false by default; whoever writes the Catalogue ticks it (column grant + RLS);
-- anyone else changes nothing. Run with `supabase test db`.
begin;
select plan(5);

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
  ('outsider', pg_temp.new_user('outsider-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = 'general_director'
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = 'director'));
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;

select pg_temp.act_as(pg_temp.id_of('director'));
insert into public.artists (organization_id, name, relation)
values (pg_temp.id_of('org'), 'Instru ' || (select v from vars where k = 'tag'), 'signed');
insert into ids select 'artist', id from public.artists where name = 'Instru ' || (select v from vars where k = 'tag');
insert into ids select 'title', public.create_master(pg_temp.id_of('org'), 'Sans paroles',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'))));

select is((select instrumental from public.masters where id = pg_temp.id_of('title')), false,
          'a title is not instrumental by default');
select lives_ok(format($$ update public.masters set instrumental = true where id = %L $$,
  pg_temp.id_of('title')), 'whoever writes the Catalogue ticks it');
select is((select instrumental from public.masters where id = pg_temp.id_of('title')), true,
          'the flag is kept');

select pg_temp.act_as(pg_temp.id_of('outsider'));
select lives_ok(format($$ update public.masters set instrumental = false where id = %L $$,
  pg_temp.id_of('title')), 'anyone else writes no row (RLS)');
reset role;
select is((select instrumental from public.masters where id = pg_temp.id_of('title')), true,
          'the flag stays ticked');

select * from finish();
rollback;
