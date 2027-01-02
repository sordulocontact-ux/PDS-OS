-- Listes d'artistes, de sessions et de deals (…20261231120101, Sacha,
-- 31/12/2026): a private list is its author's alone, the direction included;
-- a shared one is read by the team, which adds and removes its records; only
-- its author renames, shares or deletes it; a record one does not read
-- neither enters a list nor shows through it. Run with `supabase test db`.
begin;
select plan(27);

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
insert into ids select n, pg_temp.new_user(n || '-' || substr(md5(random()::text), 1, 8) || '@pds.test')
  from unnest(array['director', 'alize', 'creative', 'waiting']) n;
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('alize', 'project_manager'),
               ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts where id = (select id from ids where name = r.name));
insert into ids select 'alize_person', person_id from public.accounts where id = (select id from ids where name = 'alize');
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.size(p text) returns integer language sql as $$
  select count(*)::int from public.record_list_items where list_id = pg_temp.id_of(p) $$;
grant execute on function pg_temp.size(text) to authenticated;
with a as (insert into public.artists (organization_id, name, relation)
  select pg_temp.id_of('org'), 'Liste ' || n, 'collaboration' from generate_series(1, 3) n returning id, name)
insert into ids select 'artist' || right(name, 1), id from a;
insert into ids select 'deal', id from public.deals
  where organization_id = pg_temp.id_of('org') limit 1;

-- Private -----------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('alize'));
insert into ids select 'mine', public.create_record_list(pg_temp.id_of('org'), 'artist', '  À relancer ', false,
  array[pg_temp.id_of('artist2'), pg_temp.id_of('artist1'), pg_temp.id_of('artist2')]);
select is((select name from public.record_lists where id = pg_temp.id_of('mine')), 'À relancer', 'a list is named, trimmed');
select is(pg_temp.size('mine'), 2, 'each record once');
select is((select array_agg(artist_id order by position) from public.record_list_items where list_id = pg_temp.id_of('mine')),
          array[pg_temp.id_of('artist2'), pg_temp.id_of('artist1')], 'in the order chosen');
select is(public.add_records_to_list(pg_temp.id_of('mine'), array[pg_temp.id_of('artist1'), pg_temp.id_of('artist3')]),
          array[pg_temp.id_of('artist3')], 'adding says who really joined');
select throws_ok($$select public.create_record_list(pg_temp.id_of('org'), 'artist', '  ', false, '{}')$$, '23514', null, 'a name is needed');
select throws_ok($$select public.create_record_list(pg_temp.id_of('org'), 'contact', 'x', false, '{}')$$, '23514', null, 'an unknown kind is refused');
select throws_ok($$select public.add_records_to_list(pg_temp.id_of('mine'), array[gen_random_uuid()])$$, '42501', null, 'a record that does not exist is refused');
select throws_ok($$insert into public.record_lists (organization_id, kind, name, owner_person_id)
  values (pg_temp.id_of('org'), 'artist', 'x', gen_random_uuid())$$, '42501', null, 'no list in someone else''s name');
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select is((select count(*)::int from public.record_lists where id = pg_temp.id_of('mine')), 0, 'private: not even the direction reads it');
select is(pg_temp.size('mine'), 0, 'nor what it holds');
select throws_ok($$select public.add_records_to_list(pg_temp.id_of('mine'), array[pg_temp.id_of('artist1')])$$, 'P0002', 'list_not_found', 'nor adds to it');
select is(public.remove_records_from_list(pg_temp.id_of('mine'), array[pg_temp.id_of('artist1')]), 0, 'nor removes from it');

-- Shared ------------------------------------------------------------------
reset role;
select pg_temp.act_as(pg_temp.id_of('alize'));
update public.record_lists set shared = true where id = pg_temp.id_of('mine');
reset role;
select pg_temp.act_as(pg_temp.id_of('creative'));
select is(pg_temp.size('mine'), 3, 'shared: the team reads it');
select is(public.remove_records_from_list(pg_temp.id_of('mine'), array[pg_temp.id_of('artist1')]), 1, 'and keeps it up');
select is(public.add_records_to_list(pg_temp.id_of('mine'), array[pg_temp.id_of('artist1')]), array[pg_temp.id_of('artist1')], 'both ways');
update public.record_lists set name = 'Volée' where id = pg_temp.id_of('mine');
delete from public.record_lists where id = pg_temp.id_of('mine');
select is((select name from public.record_lists where id = pg_temp.id_of('mine')), 'À relancer', 'only its author renames or deletes it');
select throws_ok($$update public.record_lists set owner_person_id = public.auth_person_id()$$, '42501', null, 'nobody takes it over');
reset role;
select pg_temp.act_as(pg_temp.id_of('waiting'));
select is((select count(*)::int from public.record_lists), 0, 'a member not approved reads none');
select throws_ok($$select public.create_record_list(pg_temp.id_of('org'), 'artist', 'x', false, '{}')$$, '42501', null, 'nor makes one');
reset role;

-- A collective made from a list ------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'main', id from public.artists where organization_id = pg_temp.id_of('org')
  and archived_at is null and id not in (select id from ids) limit 1;
insert into ids select 'project', public.create_collective_project(
  p_organization_id => pg_temp.id_of('org'), p_title => 'Depuis une liste', p_type => 'content',
  p_main_artist_id => pg_temp.id_of('main'),
  p_assignee_person_id => pg_temp.id_of('alize_person'), p_selection_id => pg_temp.id_of('mine'));
reset role;
select is((select array_agg(tp.artist_id order by t.position) from public.title_participations tp
             join public.project_titles t on t.id = tp.title_id where t.project_id = pg_temp.id_of('project')),
          (select array_agg(artist_id order by position) from public.record_list_items where list_id = pg_temp.id_of('mine')),
          'the artists of the list are proposed, in its order');
update public.record_lists set shared = false where id = pg_temp.id_of('mine');
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$select public.create_collective_project(
  p_organization_id => pg_temp.id_of('org'), p_title => 'Refusé', p_type => 'content',
  p_main_artist_id => pg_temp.id_of('main'), p_assignee_person_id => pg_temp.id_of('main'),
  p_selection_id => pg_temp.id_of('mine'))$$, 'P0002', 'selection_not_found', 'never from someone else''s private list');
reset role;
update public.record_lists set shared = true where id = pg_temp.id_of('mine');

-- A deal keeps its own rules -------------------------------------------------
insert into public.record_lists (id, organization_id, kind, name, owner_person_id, shared)
  select gen_random_uuid(), pg_temp.id_of('org'), 'deal', 'Deals test',
         (select person_id from public.accounts where id = pg_temp.id_of('alize')), true;
insert into ids select 'deals', id from public.record_lists where name = 'Deals test' order by created_at desc limit 1;
insert into public.record_list_items (organization_id, list_id, kind, deal_id)
  select pg_temp.id_of('org'), pg_temp.id_of('deals'), 'deal', pg_temp.id_of('deal') where pg_temp.id_of('deal') is not null;
create temp table seen as select pg_temp.size('deals') as n;
grant select on seen to authenticated;
select pg_temp.act_as(pg_temp.id_of('waiting'));
select is(pg_temp.size('deals'), 0, 'who does not read the list reads none of its deals');
reset role;
select pg_temp.act_as(pg_temp.id_of('creative'));
select is(pg_temp.size('deals'), (select count(*)::int from public.deals where id = pg_temp.id_of('deal')),
          'a deal shows through a list only to who reads the deal');
select throws_ok($$insert into public.record_list_items (organization_id, list_id, kind, deal_id)
  values (pg_temp.id_of('org'), pg_temp.id_of('mine'), 'artist', gen_random_uuid())$$, null, null, 'a list holds its own kind only');
reset role;
with a as (insert into public.artists (organization_id, name, relation)
  values (pg_temp.id_of('org'), 'Liste 4', 'collaboration') returning id) insert into ids select 'artist4', id from a;
insert into public.record_list_items (organization_id, list_id, kind, artist_id)
  values (pg_temp.id_of('org'), pg_temp.id_of('mine'), 'artist', pg_temp.id_of('artist4'));
delete from public.activity_events where artist_id = pg_temp.id_of('artist4');
delete from public.network_contacts where artist_id = pg_temp.id_of('artist4');
delete from public.artists where id = pg_temp.id_of('artist4');
select is(pg_temp.size('mine'), 3, 'a record deleted leaves its lists');
select pg_temp.act_as(pg_temp.id_of('alize'));
delete from public.record_lists where id = pg_temp.id_of('mine');
select is(pg_temp.size('mine'), 0, 'its author deletes it, with its lines');
select is((select count(*)::int from public.artists where id = pg_temp.id_of('artist1')), 1, 'its records stay');
reset role;
select * from finish();
rollback;
