-- Retours de Sacha du 07/12/2026, playlists (20261207100501): a pitch per platform,
-- declared deposited outside the app; curators of the Réseau; « Clore les dépôts »
-- refused without any deposit; the playlists obtained. Simulation only, rolled back.
-- Run with `supabase test db`.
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
  ('director', pg_temp.new_user('pl-director-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('owner', pg_temp.new_user('pl-owner-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('da', pg_temp.new_user('pl-da-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('da', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id where name in ('director', 'owner', 'da');
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
create function pg_temp.org() returns uuid language sql as $$ select id from ids where name = 'org' $$;
create function pg_temp.prj() returns uuid language sql as $$ select id from ids where name = 'project' $$;
grant execute on function pg_temp.id_of(text), pg_temp.org(), pg_temp.prj() to authenticated;

select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'project', public.create_project(pg_temp.org(),
  'PL ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.prj(), pg_temp.id_of('owner_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');
reset role;
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.org(), 'person', 'Curatrice PL ' || (select v from vars where k = 'tag'), array['other']);
insert into ids select 'curator', id from public.network_contacts where name = 'Curatrice PL ' || (select v from vars where k = 'tag');
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into public.marketing_activations (organization_id, project_id, kind, title, owner_person_id, due_on)
values (pg_temp.org(), pg_temp.prj(), 'other', 'Playlists', pg_temp.id_of('owner_person'), current_date + 10);
insert into ids select 'pitch', id from public.marketing_activations where project_id = pg_temp.prj() and title = 'Playlists';

select throws_ok($$ select public.launch_pitch(pg_temp.id_of('pitch')) $$,
                 '23514', 'pitch_required', 'no launch without the pitch written');
insert into public.activation_messages (organization_id, project_id, activation_id, target_id, kind, body)
values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('pitch'), null, 'pitch', 'Un titre de nuit, lent et lumineux.');
select throws_ok($$ select public.launch_pitch(pg_temp.id_of('pitch')) $$,
                 '23514', 'pitch_destination_required', 'nor without a platform or a curator');
select lives_ok($$ select public.set_pitch_platforms(pg_temp.id_of('pitch'), array['spotify', 'deezer']) $$,
                'the platforms are chosen');
insert into public.activation_targets (organization_id, project_id, activation_id, contact_id)
values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('pitch'), pg_temp.id_of('curator'));
insert into ids select 'target', id from public.activation_targets where activation_id = pg_temp.id_of('pitch');
select lives_ok($$ select public.launch_pitch(pg_temp.id_of('pitch'), null) $$, 'launched');
select throws_ok($$ select public.close_pitch_deposits(pg_temp.id_of('pitch')) $$,
                 '23514', 'deposit_required', 'the deposits are not closed before one');
select lives_ok($$ select public.declare_pitch_deposit(pg_temp.id_of('pitch'), 'spotify') $$,
                'a deposit on Spotify for Artists is declared');
select lives_ok($$ select public.set_pitch_platforms(pg_temp.id_of('pitch'), array[]::text[]) $$,
                'the list changed');
reset role;
select is((select string_agg(platform || ':' || (deposited_by = pg_temp.id_of('owner_person'))::text, ',')
             from public.activation_pitch_platforms where activation_id = pg_temp.id_of('pitch')),
          'spotify:true', 'a deposit declared stays, with its author');
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.note_activation_target_reply(pg_temp.id_of('target')) $$,
                 '42501', null, 'only who writes the campaign notes a reply');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.note_activation_target_reply(pg_temp.id_of('target')) $$,
                'the curator answered');
select lives_ok($$ select public.close_pitch_deposits(pg_temp.id_of('pitch')) $$, 'deposits closed');
select lives_ok($$ insert into public.activation_playlists (organization_id, project_id, activation_id, name, platform, added_on, url)
                   values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('pitch'), 'Fresh Finds France', 'spotify', current_date, null) $$,
                'a playlist obtained is noted');
reset role;
select is((select status from public.marketing_activations where id = pg_temp.id_of('pitch')),
          'done_declared', 'the campaign is done, waiting for its playlists');
select * from finish();
rollback;
