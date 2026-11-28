-- PDS MIC 3 (04, 05), 20261128190301_legal_project_rules.sql: the project's
-- legal rules said once, a title's SACEM exception, what applies to each title,
-- and the plan's SACEM items done when the decision says so. Run with
-- `supabase test db`.
begin;
select plan(16);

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
  ('manager', pg_temp.new_user('manager-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('outsider', pg_temp.new_user('outsider-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = 'project_manager'
 where m.person_id = (select person_id from public.accounts where id = pg_temp.id_of('manager'));
insert into ids select 'manager_person', person_id from public.accounts
 where id = pg_temp.id_of('manager');
insert into public.projects (organization_id, title, type, music_format, owner_person_id)
values (pg_temp.id_of('org'), 'Règles ' || (select v from vars where k = 'tag'), 'music_release',
        'album', pg_temp.id_of('manager_person'));
insert into ids select 'project', id from public.projects
 where title = 'Règles ' || (select v from vars where k = 'tag');
insert into public.masters (organization_id, title)
values (pg_temp.id_of('org'), 'Un ' || (select v from vars where k = 'tag')),
       (pg_temp.id_of('org'), 'Deux ' || (select v from vars where k = 'tag')),
       (pg_temp.id_of('org'), 'Ailleurs ' || (select v from vars where k = 'tag'));
insert into ids select 'one', id from public.masters where title = 'Un ' || (select v from vars where k = 'tag');
insert into ids select 'two', id from public.masters where title = 'Deux ' || (select v from vars where k = 'tag');
insert into ids select 'elsewhere', id from public.masters where title = 'Ailleurs ' || (select v from vars where k = 'tag');
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('one'), 1),
       (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('two'), 2);

create function pg_temp.sacem(p_master text) returns text language sql as $$
  select s.declaration || '|' || coalesce(s.handled_by, '-') || '|' || coalesce(s.state, '-')
         || '|' || s.inherited
    from public.legal_title_sacem(pg_temp.id_of('project'), pg_temp.id_of(p_master)) s
$$;

-- 1. Nothing said: each title is « À confirmer ».
select is(pg_temp.sacem('one'), 'to_confirm|-|-|true', 'no rule: the title is to confirm');

-- 2. The rule, said once by someone of the Juridique.
select pg_temp.act_as(pg_temp.id_of('manager'));
select lives_ok($$ select public.set_legal_project_rules(pg_temp.id_of('project'), true,
  'participation', 'instrumental_licence') $$, 'the rules are said once for the project');
select is((select artist_nature || '|' || beatmaker_nature from public.legal_project_rules
            where project_id = pg_temp.id_of('project')),
          'participation|instrumental_licence', 'the default natures are kept');
select throws_ok($$ select public.set_legal_project_rules(pg_temp.id_of('project'), true,
  'loan', null) $$, '22023', 'agreement_nature_invalid', 'a default nature is a known one');
reset role;
select is(pg_temp.sacem('one'), 'yes|third_party|to_do|true',
          'handled outside PDS: the title inherits a third party''s declaration');

-- 3. An exception changes its title only.
select pg_temp.act_as(pg_temp.id_of('manager'));
select lives_ok($$ select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('two'),
  'yes', 'pds', 'to_do', 'ignored') $$, 'a title is declared by PDS, as an exception');
reset role;
select is(pg_temp.sacem('two'), 'yes|pds|to_do|false', 'the exception applies to its title');
select is(pg_temp.sacem('one'), 'yes|third_party|to_do|true', 'the other title keeps the rule');
select is((select third_party from public.legal_sacem_titles
            where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('two')),
          null, 'no third party is kept when PDS declares');
select pg_temp.act_as(pg_temp.id_of('manager'));
select throws_ok($$ select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('two'),
  'yes', null, 'to_do', null) $$, '22023', 'sacem_title_invalid', '« Oui » says who declares');
select throws_ok($$ select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('elsewhere'),
  'no', null, null, null) $$, 'P0001', 'title_not_in_project', 'only a title of the project');
select lives_ok($$ select public.set_legal_sacem_title(pg_temp.id_of('project'), pg_temp.id_of('two'),
  null, null, null, null) $$, 'the exception is removed');
reset role;
select is(pg_temp.sacem('two'), 'yes|third_party|to_do|true', 'the title follows the project again');

-- 4. Nobody outside the Juridique writes or reads.
select pg_temp.act_as(pg_temp.id_of('outsider'));
select throws_ok($$ select public.set_legal_project_rules(pg_temp.id_of('project'), false, null, null) $$,
  '42501', null, 'an outsider cannot say the rules');
select is((select count(*)::int from public.legal_project_rules
            where project_id = pg_temp.id_of('project')), 0, 'an outsider reads no rule');
reset role;

-- 5. The plan: a clarification is done once decided; a « Non » needs no declaration.
insert into public.legal_plans (organization_id, project_id, status, launched_at)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'active', now());
insert into public.legal_plan_items (organization_id, plan_id, project_id, item_key, kind, master_id,
                                     label, status)
select pg_temp.id_of('org'), p.id, pg_temp.id_of('project'), k.key, 'formality', pg_temp.id_of('two'),
       k.key, 'action_now'
  from public.legal_plans p, (values ('sacem:x'), ('formality:x')) k (key)
 where p.project_id = pg_temp.id_of('project');
update public.legal_project_rules set sacem_managed_outside = null
 where project_id = pg_temp.id_of('project');
insert into public.legal_sacem_titles (project_id, master_id, organization_id, declaration, updated_by)
values (pg_temp.id_of('project'), pg_temp.id_of('two'), pg_temp.id_of('org'), 'no',
        pg_temp.id_of('manager_person'));
select is((select array_agg(public.legal_plan_item_done(i) order by i.item_key)
             from public.legal_plan_items i where i.project_id = pg_temp.id_of('project')),
          array[true, true], 'decided « Non »: the clarification and the declaration are done');

select * from finish();
rollback;
