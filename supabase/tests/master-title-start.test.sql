-- Master, a title's point of departure and its master final received
-- (supabase/migrations/20261128190201_master_title_start.sql): the owner
-- answers « D'où part ce titre ? », checks the received master final,
-- reopens a step with its reason; nobody else writes; a checked master is
-- never deleted. Run with `supabase test db`.
begin;
select plan(12);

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
values (pg_temp.id_of('org'), 'Reçu ' || (select v from vars where k = 'tag'), 'signed');
insert into ids select 'artist', id from public.artists where name = 'Reçu ' || (select v from vars where k = 'tag');
insert into ids select 'title', public.create_master(pg_temp.id_of('org'), 'Déjà fini',
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'))));
insert into ids select 'project', public.create_project(pg_temp.id_of('org'),
  'MT ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.id_of('project'), pg_temp.id_of('owner_person'));
reset role;
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('title'), 1);
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');
create function pg_temp.add_audio(p_name text, p_state text) returns void
language plpgsql as $$
declare v_id uuid;
begin
  insert into public.master_files (organization_id, master_id, category, audio_state,
                                   path, file_name, mime, bytes)
  values (pg_temp.id_of('org'), pg_temp.id_of('title'), 'audio', p_state,
          pg_temp.id_of('org') || '/' || pg_temp.id_of('title') || '/' || gen_random_uuid() || '.wav',
          p_name || '.wav', 'audio/wav', 1000)
  returning id into v_id;
  insert into ids values (p_name, v_id);
end $$;

-- 1. « D'où part ce titre ? »: the owner answers, another manager cannot.
select lives_ok(format($$ select public.set_master_title_start(%L, %L, 'final') $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), 'the owner answers the point of departure');
select is((select start from public.master_title_starts
            where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('title')),
          'final', 'the answer is kept');
select throws_ok(format($$ select public.set_master_title_start(%L, %L, 'chips') $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), '23514', null, 'an unknown start is refused');
select pg_temp.act_as(pg_temp.id_of('other'));
select throws_ok(format($$ select public.set_master_title_start(%L, %L, 'demo') $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), '42501', null, 'only the owner answers');

-- 2. The received master final is checked; a maquette is not a master final.
select pg_temp.act_as(pg_temp.id_of('owner'));
select pg_temp.add_audio('maquette', 'demo');
select pg_temp.add_audio('master', 'final_master');
select throws_ok(format($$ select public.check_received_master(%L, %L, %L) $$,
  pg_temp.id_of('project'), pg_temp.id_of('title'), pg_temp.id_of('maquette')),
  'P0001', 'not_a_master_final', 'only a master final of the title is checked');
select lives_ok(format($$ select public.check_received_master(%L, %L, %L) $$,
  pg_temp.id_of('project'), pg_temp.id_of('title'), pg_temp.id_of('master')),
  'the owner checks the received master final');
select is((select checked_by from public.master_title_starts
            where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('title')),
          pg_temp.id_of('owner_person'), 'who checked it is kept');

-- 3. A checked master final is used: never deleted.
select is(public.master_file_in_use(pg_temp.id_of('master')), true,
          'a checked master final is in use');

-- 4. Reopening needs a reason; it clears the check; back while nothing started.
select throws_ok(format($$ select public.reopen_received_master(%L, %L, 'mix', '  ') $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), '23514', 'reason_required',
  'a step is reopened with its reason');
select lives_ok(format($$ select public.reopen_received_master(%L, %L, 'mix', 'voix à refaire') $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), 'the owner reopens the mixing');
select is((select checked_at is null and reopened = 'mix' from public.master_title_starts
            where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('title')),
          true, 'the reopening clears the check');
insert into public.master_flow_sources (organization_id, project_id, master_id, file_id, vocals_final)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('title'),
        pg_temp.id_of('maquette'), true);
select throws_ok(format($$ select public.reopen_received_master(%L, %L, null) $$,
  pg_temp.id_of('project'), pg_temp.id_of('title')), 'P0001', 'workflow_started',
  'the received master does not come back once the workflow started again');

select * from finish();
rollback;
