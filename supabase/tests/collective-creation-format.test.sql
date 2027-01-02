-- Creating a collective by its format (20270102100101, Sacha 02/01/2027): a
-- content collective takes titles of the Catalogue, credited as a musical
-- one's, and a validator of the Master; its shoot date gives its deals their
-- due date at birth; a title given its master later, or added by « Modifier »,
-- is credited the same way, a master also in a simple project left as it is.
-- Run with `supabase test db`.
begin;
select plan(10);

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

insert into ids
select r.name, pg_temp.new_user(r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;
create function pg_temp.credits(p_master text) returns text[] language sql as $$
  select array_agg(ids.name || ':' || ma.role || ':' || ma.position order by ma.position)
    from public.master_artists ma join ids on ids.id = ma.artist_id
   where ma.master_id = pg_temp.id_of(p_master) $$;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Elio'), ('Lila')) as v (label);
insert into ids select lower(v.label), a.id
  from (values ('PDS'), ('Elio'), ('Lila')) as v (label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();
insert into ids select 'format', id from public.content_formats
 where organization_id = pg_temp.id_of('org') limit 1;

select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select v.name, public.create_master(pg_temp.id_of('org'), v.name || ' ' || pg_temp.tag(),
    jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of(v.artist), 'role', 'main')))
  from (values ('m_ready', 'elio'), ('m_later', 'lila'), ('m_edit', 'elio'), ('m_simple', 'elio')) as v (name, artist);
insert into ids select 'simple', public.create_project(pg_temp.id_of('org'), 'Single ' || pg_temp.tag(),
  'music_release', array[pg_temp.id_of('m_simple')], p_music_format => 'single',
  p_assignee_person_id => pg_temp.id_of('owner_person'));

insert into ids select 'mic', public.create_collective_project(pg_temp.id_of('org'),
  'Mic ' || pg_temp.tag(), 'content', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_master_ids => array[pg_temp.id_of('m_ready')],
  p_due_date => date '2027-06-01',
  p_master_validator_person_id => pg_temp.id_of('owner_person'),
  p_guest_placements => jsonb_build_array(
    jsonb_build_object('artist_id', pg_temp.id_of('elio'), 'master_id', pg_temp.id_of('m_ready')),
    jsonb_build_object('artist_id', pg_temp.id_of('lila'), 'master_id', null)),
  p_shoot_on => date '2027-04-30');
reset role;

select is((select count(*)::int from public.project_titles
            where project_id = pg_temp.id_of('mic') and master_id = pg_temp.id_of('m_ready')), 1,
  'a content collective takes a title of the Catalogue');
select is(pg_temp.credits('m_ready'), array['pds:main:1', 'elio:featuring:2'],
  'credited as a musical collective: PDS at the head, the guest in featuring');
select is((select master_validator_person_id from public.projects where id = pg_temp.id_of('mic')),
  pg_temp.id_of('owner_person'), 'a PDS Mic keeps who validates the master');
select is((select shoot_on from public.projects where id = pg_temp.id_of('mic')), date '2027-04-30',
  'the shoot date is set at creation');
select is((select array_agg(distinct due_on) from public.deals where project_id = pg_temp.id_of('mic')),
  array[date '2027-04-09'], 'the deals are born due 21 days before the shoot');
select is((select count(*)::int from public.deals where project_id = pg_temp.id_of('mic')), 2,
  'one deal per guest');

-- The manager accepts: the project is hers to write.
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(a.id, 'accepted') from public.project_assignments a
 where a.project_id = pg_temp.id_of('mic') and a.status = 'pending';
reset role;

-- Lila's title without a name gets its master afterwards.
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.attach_master_to_project_title(t.id, pg_temp.id_of('m_later'))
  from public.project_titles t
 where t.project_id = pg_temp.id_of('mic') and t.master_id is null;
reset role;
select is(pg_temp.credits('m_later'), array['pds:main:1', 'lila:featuring:2'],
  'attached later: PDS main, the guest in featuring, none twice');

-- A master also in a simple project gets no automatic credit.
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select 'empty', t.title_id from public.add_project_title(pg_temp.id_of('mic')) as t (title_id);
select public.attach_master_to_project_title(pg_temp.id_of('empty'), pg_temp.id_of('m_simple'));
reset role;
select is(pg_temp.credits('m_simple'), array['elio:main:1'],
  'a master of a simple project is left as it is');

-- A master linked to a collective afterwards (the trigger of the link).
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('mic'), pg_temp.id_of('m_edit'), 10);
select is(pg_temp.credits('m_edit'), array['pds:main:1', 'elio:main:2'],
  'a master linked without a participation: PDS at the head, the other credits kept');
select is((select count(*)::int from public.title_participations
            where project_id = pg_temp.id_of('mic')), 2, 'the credits add no participation');
select * from finish();
rollback;
