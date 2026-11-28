-- PDS MIC 3 (06, 10), 20261128190401_legal_plan_sacem_follow.sql: the open SACEM
-- item of a launched plan follows its title's decision (key, label, status,
-- dependencies, task). Run with `supabase test db`.
begin;
select plan(12);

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
create function pg_temp.id_of(p_name text) returns uuid language sql as $$
  select id from ids where name = p_name
$$;
grant execute on function pg_temp.id_of(text) to authenticated;
create temp table vars (k text primary key, v text) on commit drop;
grant all on vars to authenticated;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);

insert into ids values
  ('manager', pg_temp.new_user('manager-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = 'project_manager'
 where m.person_id = (select person_id from public.accounts where id = pg_temp.id_of('manager'));
insert into ids select 'manager_person', person_id from public.accounts
 where id = pg_temp.id_of('manager');
insert into public.projects (organization_id, title, type, music_format, owner_person_id)
values (pg_temp.id_of('org'), 'Suivi ' || (select v from vars where k = 'tag'), 'music_release',
        'album', pg_temp.id_of('manager_person'));
insert into ids select 'project', id from public.projects
 where title = 'Suivi ' || (select v from vars where k = 'tag');
insert into public.masters (organization_id, title)
values (pg_temp.id_of('org'), 'Néons ' || (select v from vars where k = 'tag'));
insert into ids select 'title', id from public.masters
 where title = 'Néons ' || (select v from vars where k = 'tag');
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('title'), 1);

-- A launched plan, as the launch stored it while PDS declared: the title's
-- split, then its declaration waiting for it, given to the manager (a task).
insert into public.legal_plans (organization_id, project_id, status, launched_at)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'active', now());
insert into public.legal_plan_items (organization_id, plan_id, project_id, item_key, kind, master_id,
                                     label, subject, status, depends_on, responsible_person_id)
select pg_temp.id_of('org'), p.id, pg_temp.id_of('project'), k.key, k.kind, pg_temp.id_of('title'),
       k.label, 'Néons', 'blocked', k.deps, pg_temp.id_of('manager_person')
  from public.legal_plans p,
       (values ('splits:' || pg_temp.id_of('title'), 'splits', 'Répartir l''édition de « Néons »',
                '{}'::text[]),
               ('formality:' || pg_temp.id_of('title'), 'formality', 'Déclarer « Néons » à la SACEM',
                array['splits:' || pg_temp.id_of('title')])) k (key, kind, label, deps)
 where p.project_id = pg_temp.id_of('project');
insert into ids select 'item', id from public.legal_plan_items
 where project_id = pg_temp.id_of('project') and kind = 'formality';
select public.legal_plan_item_task(pg_temp.id_of('item'));

create function pg_temp.item() returns text language sql as $$
  select split_part(i.item_key, ':', 1) || '|' || i.status || '|' || i.label
    from public.legal_plan_items i where i.id = pg_temp.id_of('item')
$$;
create function pg_temp.task() returns text language sql as $$
  select string_agg(t.title || '|' || t.status, ';')
    from public.tasks t where t.legal_plan_item_id = pg_temp.id_of('item')
$$;

select is(pg_temp.task(), 'Déclarer « Néons » à la SACEM|todo', 'the declaration has its task');

-- 1. The project's rule now says a third party declares: a follow-up.
select pg_temp.act_as(pg_temp.id_of('manager'));
select lives_ok($$ select public.set_legal_project_rules(pg_temp.id_of('project'), true, null, null) $$,
                'the rule is said after the launch');
reset role;
select is(pg_temp.item(), 'formality|waiting_external|Suivre la déclaration SACEM de « Néons »',
          'a third party declares: the item is a follow-up, waiting');
select is(pg_temp.task(), 'Suivre la déclaration SACEM de « Néons »|todo', 'its task says the same');

-- 2. The title's exception names the third party.
select pg_temp.act_as(pg_temp.id_of('manager'));
select lives_ok($$ select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('title'),
  'yes', 'third_party', 'to_do', 'Éditions Nocturne') $$, 'the title names who declares it');
reset role;
select is(pg_temp.item(),
          'formality|waiting_external|Suivre la déclaration SACEM de « Néons » par Éditions Nocturne',
          'the follow-up names the third party');

-- 3. Nobody knows any more: the clarification.
select pg_temp.act_as(pg_temp.id_of('manager'));
select lives_ok($$ select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('title'),
  'to_confirm', null, null, null) $$, 'the title is to confirm again');
reset role;
select is(pg_temp.item(), 'sacem|action_now|Décider si « Néons » est à déclarer à la SACEM',
          'to confirm: the item becomes the clarification, to do now');

-- 4. PDS declares: the declaration again, after the title's split.
select pg_temp.act_as(pg_temp.id_of('manager'));
select lives_ok($$ select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('title'),
  'yes', 'pds', 'to_do', null) $$, 'PDS declares the title');
reset role;
select is(pg_temp.item() || '|' || (select array_to_string(depends_on, ',') from public.legal_plan_items
                                      where id = pg_temp.id_of('item')),
          'formality|blocked|Déclarer « Néons » à la SACEM|splits:' || pg_temp.id_of('title'),
          'the declaration waits for the split again');
select is(pg_temp.task(), 'Déclarer « Néons » à la SACEM|todo', 'its task is the declaration, open');

-- 5. « Non »: done, its task closed by the tick.
select pg_temp.act_as(pg_temp.id_of('manager'));
select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('title'),
  'no', null, null, null);
reset role;
select is(pg_temp.task(), 'Déclarer « Néons » à la SACEM|done', '« Non »: the task is closed');

select * from finish();
rollback;
