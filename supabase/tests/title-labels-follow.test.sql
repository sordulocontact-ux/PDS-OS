-- The démarche and task labels follow a provisional title's name
-- (20270102160101). Run with `supabase test db`.
begin;
select plan(5);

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

insert into ids
select r.name, pg_temp.new_user(r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('other'), ('creative')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other', 'project_manager'), ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'other', 'creative');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Nadia'), ('Lou')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('nadia', 'Nadia'), ('lou', 'Lou')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

-- A content collective with two guests (a title without a name each), its
-- creative director on the team, accepted (launched) by « owner ».
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'c1', public.create_collective_project(pg_temp.id_of('org'),
  'Mic ' || pg_temp.tag(), 'content', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_creative_person_ids => array[pg_temp.id_of('creative_person')],
  p_guest_artist_ids => array[pg_temp.id_of('nadia'), pg_temp.id_of('lou')]);
insert into ids select 'm_cat', public.create_master(pg_temp.id_of('org'), 'Catalogue ' || pg_temp.tag(),
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')));
reset role;
insert into ids select 'assignment', id from public.project_assignments where project_id = pg_temp.id_of('c1');
insert into ids select 't' || position, id from public.project_titles where project_id = pg_temp.id_of('c1');
insert into ids select 'p_' || a.name, tp.id from public.title_participations tp
  join public.artists a2 on a2.id = tp.artist_id
  join (values ('nadia'), ('lou')) as a (name) on a2.id = pg_temp.id_of(a.name)
 where tp.project_id = pg_temp.id_of('c1');
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('assignment'), 'accepted');
select public.set_title_participation_status(pg_temp.id_of('p_nadia'), 'confirmed');
reset role;

-- A provisional master with its démarche and task, named afterwards.
insert into ids select 'm1', gen_random_uuid();
insert into public.masters (id, organization_id, title, demo_status, title_is_provisional)
values (pg_temp.id_of('m1'), pg_temp.id_of('org'), public.provisional_title_name(pg_temp.id_of('t1')), 'draft', true);
insert into public.legal_plans (organization_id, project_id, status)
values (pg_temp.id_of('org'), pg_temp.id_of('c1'), 'proposed')
on conflict do nothing;
insert into public.legal_plan_items (organization_id, plan_id, project_id, item_key, kind, master_id, subject, label, status)
select pg_temp.id_of('org'), p.id, p.project_id, 'formality:test', 'formality', pg_temp.id_of('m1'), m.title,
       format('Déclarer « %s » à la SACEM', m.title), 'action_now'
  from public.legal_plans p, public.masters m
 where p.project_id = pg_temp.id_of('c1') and m.id = pg_temp.id_of('m1');
insert into public.tasks (organization_id, project_id, title, legal_plan_item_id, assignee_person_id)
select i.organization_id, i.project_id, i.label, i.id, pg_temp.id_of('owner_person') from public.legal_plan_items i
 where i.master_id = pg_temp.id_of('m1')
   and not exists (select 1 from public.tasks t where t.legal_plan_item_id = i.id);

select ok((select title from public.masters where id = pg_temp.id_of('m1')) like 'Titre %(à nommer)', 'a provisional master takes the common label');
update public.masters set title = 'Vrai nom' where id = pg_temp.id_of('m1');
select is((select subject from public.legal_plan_items where master_id = pg_temp.id_of('m1')),
  'Vrai nom', 'the démarche''s subject follows the name');
select is((select label from public.legal_plan_items where master_id = pg_temp.id_of('m1')),
  'Déclarer « Vrai nom » à la SACEM', 'its label too');
select is((select distinct t.title from public.tasks t join public.legal_plan_items i on i.id = t.legal_plan_item_id
            where i.master_id = pg_temp.id_of('m1')), 'Déclarer « Vrai nom » à la SACEM', 'and its task');
update public.masters set title = 'Autre nom' where id = pg_temp.id_of('m1');
select is((select subject from public.legal_plan_items where master_id = pg_temp.id_of('m1')),
  'Vrai nom', 'a named title''s renaming is left as before');

select * from finish();
rollback;
