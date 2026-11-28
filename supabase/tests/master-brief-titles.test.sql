-- Master, a title's own artistic direction in the Brief of a collective
-- (supabase/migrations/20261128191001_master_brief_titles.sql): the owner
-- writes a title's exception, nobody else; an exception emptied is gone;
-- a title out of the project is refused; the recorded Brief is to record
-- again; whoever sees the project reads it. Run with `supabase test db`.
begin;
select plan(10);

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
  ('other', pg_temp.new_user('other-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id where name in ('director', 'owner', 'other');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;

select pg_temp.act_as(pg_temp.id_of('director'));
insert into public.artists (organization_id, name, relation)
values (pg_temp.id_of('org'), 'Brief ' || (select v from vars where k = 'tag'), 'signed');
insert into ids select 'artist', id from public.artists where name = 'Brief ' || (select v from vars where k = 'tag');
insert into ids select 'title', public.create_master(pg_temp.id_of('org'), 'Néons',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'))));
insert into ids select 'outside', public.create_master(pg_temp.id_of('org'), 'Ailleurs',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'))));
insert into ids select 'project', public.create_project(pg_temp.id_of('org'),
  'BT ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.id_of('project'), pg_temp.id_of('owner_person'));
reset role;
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('title'), 1);
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');
-- The Brief, recorded.
insert into public.master_briefs (organization_id, project_id, direction)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'Chaud, organique');
select public.record_master_brief(pg_temp.id_of('project'));
reset role;
update public.master_briefs set content_changed_at = now() - interval '1 hour',
                                recorded_at = now() - interval '1 minute'
 where project_id = pg_temp.id_of('project');

-- 1. The owner writes a title's exception; the text is trimmed.
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok(format($$ select public.set_master_brief_title(%L, %L, '  Plus sec  ', null, 'Pas d''autotune') $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), 'the owner writes a title''s direction');
select is((select direction || ' / ' || constraints_text from public.master_brief_titles
            where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('title')),
          'Plus sec / Pas d''autotune', 'the exception is kept, trimmed');

-- 2. The recorded Brief is to record again.
reset role;
select ok((select content_changed_at > recorded_at from public.master_briefs
            where project_id = pg_temp.id_of('project')),
          'a title''s exception makes the Brief to record again');

-- 3. Nobody else writes; no direct write on the table.
select pg_temp.act_as(pg_temp.id_of('other'));
select throws_ok(format($$ select public.set_master_brief_title(%L, %L, 'Autre', null, null) $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), '42501', null, 'only the owner writes it');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok(format($$ insert into public.master_brief_titles (organization_id, project_id, master_id, direction)
  values (%L, %L, %L, 'x') $$, pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('title')),
  '42501', null, 'no direct write on the table');

-- 4. A title out of the project is refused.
select throws_ok(format($$ select public.set_master_brief_title(%L, %L, 'x', null, null) $$,
  pg_temp.id_of('project'), pg_temp.id_of('outside')), 'P0001', 'title_not_in_project',
  'a title out of the project is refused');

-- 5. Whoever sees the project reads it; another manager does not.
select is((select count(*)::int from public.master_brief_titles
            where project_id = pg_temp.id_of('project')), 1, 'the owner reads it');
select pg_temp.act_as(pg_temp.id_of('director'));
select is((select count(*)::int from public.master_brief_titles
            where project_id = pg_temp.id_of('project')), 1, 'the direction reads it');

-- 6. Every field emptied: the exception is gone.
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok(format($$ select public.set_master_brief_title(%L, %L, ' ', null, '') $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), 'the owner empties the exception');
select is((select count(*)::int from public.master_brief_titles
            where project_id = pg_temp.id_of('project')), 0, 'an emptied exception is gone');

select * from finish();
rollback;
