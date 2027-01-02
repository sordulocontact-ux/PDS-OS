-- « Négocié par » dans « Nouveau projet » d'un collectif (20261215110101, Sacha 15/12/2026): the
-- negotiator named at the creation gets every deal its guests open, told once; without one, the
-- business manager's rule stays (none when there are several); a member who does not negotiate
-- is refused. Run with `supabase test db`.
begin;
select plan(8);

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
insert into ids select 'org', id from public.organizations where slug = 'pds';
-- Two business managers: the rule alone gives no one.
update public.memberships set role = 'business'
 where organization_id = (select id from ids where name = 'org') and role = 'business_manager';

insert into ids
select r.name, pg_temp.new_user(r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('bm1'), ('bm2'), ('dev')) as r (name);
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('bm1', 'business_manager'), ('bm2', 'business_manager'), ('dev', 'business')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'bm1', 'bm2', 'dev');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Nadia'), ('Lou'), ('Kim')) as v (label);
insert into ids select v.name, a.id
  from (values ('pds', 'PDS'), ('nadia', 'Nadia'), ('lou', 'Lou'), ('kim', 'Kim')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

create function pg_temp.collective(p_name text, p_negotiator uuid) returns uuid language sql as $$
  select public.create_collective_project(pg_temp.id_of('org'), p_name || ' ' || pg_temp.tag(),
    'content', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
    p_guest_placements => jsonb_build_array(
      jsonb_build_object('artist_id', pg_temp.id_of('nadia'), 'master_id', null),
      jsonb_build_object('artist_id', pg_temp.id_of('lou'), 'master_id', null)),
    p_deal_negotiator => p_negotiator) $$;
grant execute on function pg_temp.collective(text, uuid) to authenticated;

-- 1. Named: every deal is his, he is told once; never the business managers.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'c1', pg_temp.collective('Avec', pg_temp.id_of('dev_person'));
reset role;
select is((select count(*)::int from public.deals
            where project_id = pg_temp.id_of('c1') and assignee_person_id = pg_temp.id_of('dev_person')),
  2, 'the negotiator named at the creation gets every deal');
select is((select count(*)::int from public.notifications
            where recipient_person_id = pg_temp.id_of('dev_person') and kind = 'deals_transmitted'
              and project_id = pg_temp.id_of('c1')),
  1, 'he is told once for the project');
select is((select count(*)::int from public.notifications
            where recipient_person_id in (pg_temp.id_of('bm1_person'), pg_temp.id_of('bm2_person'))
              and project_id = pg_temp.id_of('c1')),
  0, 'the business managers are not told');

-- 2. None named, two business managers: no one, as before.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'c2', pg_temp.collective('Sans', null);
reset role;
select is((select count(*)::int from public.deals
            where project_id = pg_temp.id_of('c2') and assignee_person_id is null),
  2, 'without a negotiator named and two business managers, the deals wait');

-- 3. The setting does not outlive the creation: a guest added later follows the rule.
select is(current_setting('pds.deal_negotiator', true), '', 'the negotiator is not kept after');

-- 4. A member who does not negotiate is refused.
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select pg_temp.collective('Refus', pg_temp.id_of('owner_person')) $$,
  '22023', 'assignee_cannot_negotiate', 'a member who does not negotiate is refused');
reset role;

-- 5. A guest added later: the negotiator of the project's other deals, told.
delete from public.notifications where project_id = pg_temp.id_of('c1');
insert into public.title_participations (organization_id, project_id, title_id, artist_id, status)
select organization_id, project_id, title_id, pg_temp.id_of('kim'), 'proposed'
  from public.title_participations
 where project_id = pg_temp.id_of('c1') limit 1;
select is((select assignee_person_id from public.deals
            where project_id = pg_temp.id_of('c1') and artist_id = pg_temp.id_of('kim')),
  pg_temp.id_of('dev_person'), 'a guest added later gets the project''s negotiator');
select is((select count(*)::int from public.notifications
            where recipient_person_id = pg_temp.id_of('dev_person') and kind = 'deals_transmitted'
              and project_id = pg_temp.id_of('c1')),
  1, 'he is told of it');

select * from finish();
rollback;
