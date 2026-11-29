-- Test des cas limites du 29/11/2026, 20261129030101_legal_abandoned_titles_plan.sql:
-- a collective's abandoned title asks nothing more of the launched plan (no SACEM
-- task created for it, no fiche waited for by « Faire remplir les fiches »), and a
-- reactivation brings it back. Run with `supabase test db`.
begin;
select plan(7);

create temp table ids (name text primary key, id uuid) on commit drop;
create function pg_temp.id_of(p_name text) returns uuid language sql as $$
  select id from ids where name = p_name
$$;
create temp table vars (k text primary key, v text) on commit drop;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);

insert into ids select 'org', id from public.organizations where slug = 'pds';
insert into ids select 'person', m.person_id from public.memberships m
 where m.organization_id = pg_temp.id_of('org') limit 1;
insert into public.projects (organization_id, title, type, music_format, owner_person_id, collective)
values (pg_temp.id_of('org'), 'Abandon ' || (select v from vars where k = 'tag'), 'music_release',
        'ep', pg_temp.id_of('person'), true);
insert into ids select 'project', id from public.projects
 where title = 'Abandon ' || (select v from vars where k = 'tag');
insert into public.masters (organization_id, title)
values (pg_temp.id_of('org'), 'Gardé ' || (select v from vars where k = 'tag')),
       (pg_temp.id_of('org'), 'Abandonné ' || (select v from vars where k = 'tag'));
insert into ids select 'kept', id from public.masters where title = 'Gardé ' || (select v from vars where k = 'tag');
insert into ids select 'gone', id from public.masters where title = 'Abandonné ' || (select v from vars where k = 'tag');
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('kept'), 1),
       (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('gone'), 2);
-- A collective's titles come with its masters.
update public.project_titles set status = 'active' where project_id = pg_temp.id_of('project');
-- Someone credited on the title to abandon only, without a fiche.
insert into public.master_contributors (organization_id, master_id, name, role)
values (pg_temp.id_of('org'), pg_temp.id_of('gone'), 'Mia ' || (select v from vars where k = 'tag'),
        'lyricist');

insert into public.legal_plans (organization_id, project_id, status, launched_at)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'active', now());
insert into public.legal_plan_items (organization_id, plan_id, project_id, item_key, kind, master_id,
                                     label, status, responsible_person_id)
select pg_temp.id_of('org'), p.id, pg_temp.id_of('project'), k.key, k.kind, k.master,
       k.key, 'action_now', pg_temp.id_of('person')
  from public.legal_plans p,
       (values ('onboarding', 'onboarding', null::uuid),
               ('formality:gone', 'formality', pg_temp.id_of('gone'))) k (key, kind, master)
 where p.project_id = pg_temp.id_of('project');

create function pg_temp.onboarding_done() returns boolean language sql as $$
  select public.legal_plan_item_done(i) from public.legal_plan_items i
   where i.project_id = pg_temp.id_of('project') and i.item_key = 'onboarding'
$$;
create function pg_temp.sacem_tasks() returns int language sql as $$
  select count(*)::int from public.tasks t
    join public.legal_plan_items i on i.id = t.legal_plan_item_id
   where i.project_id = pg_temp.id_of('project') and i.kind = 'formality'
     and t.status = 'todo'
$$;

-- 1. While the title is active, its credit's fiche is waited for.
select is(pg_temp.onboarding_done(), false, 'an active title''s credit waits for its fiche');

-- 2. Abandoned: its credit asks no fiche any more.
update public.project_titles
   set status = 'abandoned', abandoned_at = now(), abandoned_by = pg_temp.id_of('person'),
       abandon_reason = 'Test'
 where master_id = pg_temp.id_of('gone');
select is(pg_temp.onboarding_done(), true, 'an abandoned title''s credit asks no fiche');

-- 3. Changing the project's SACEM rule leaves the abandoned title's item alone.
insert into public.legal_project_rules (project_id, organization_id, sacem_managed_outside,
                                       updated_by)
values (pg_temp.id_of('project'), pg_temp.id_of('org'), true, pg_temp.id_of('person'))
on conflict (project_id) do update set sacem_managed_outside = true;
select is(pg_temp.sacem_tasks(), 0, 'no SACEM task is created for an abandoned title');
select is((select label from public.legal_plan_items
            where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('gone')),
          'formality:gone', 'the abandoned title''s item is not relabelled');

-- 4. Reactivated: the item follows the rule again, with its task.
update public.project_titles
   set status = 'active', abandoned_at = null, abandoned_by = null, abandon_reason = null
 where master_id = pg_temp.id_of('gone');
select ok((select label like 'Suivre la déclaration SACEM%' from public.legal_plan_items
            where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('gone')),
          'a reactivated title follows the project''s SACEM rule');
select is(pg_temp.sacem_tasks(), 1, 'its task comes back');
select is(pg_temp.onboarding_done(), false, 'its credit waits for a fiche again');

select * from finish();
rollback;
