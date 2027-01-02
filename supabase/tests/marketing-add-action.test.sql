-- « Pousser un titre » (20261231100101, Sacha 30/12/2026): the project's
-- owner adds an action after the Stratégie's validation, for the whole
-- project or for one title, a content or a campaign, written as the Brief
-- writes it; she removes it as long as nobody has worked on it. Nobody else,
-- never before the validation, never for another project's title or an
-- abandoned one. Simulation only, rolled back. Run with `supabase test db`.
begin;
select plan(44);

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
select r.name, pg_temp.new_user('aa-' || r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('outsider')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
insert into public.organizations (slug, name)
values ('aa-' || (select v from vars where k = 'tag'), 'Autre maison');
insert into ids select 'org2', id from public.organizations
 where slug = 'aa-' || (select v from vars where k = 'tag');
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
update public.memberships m set organization_id = (select id from ids where name = 'org2'),
                                status = 'approved', role = 'general_director'
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = 'outsider'));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id where name in ('director', 'owner');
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

-- Two collectives of the same owner. In the first: titles 1 and 2 with their
-- master (a release each once the plan is launched), title 3 abandoned,
-- title 4 without a release.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select v.name, public.create_collective_project(pg_temp.id_of('org'),
  v.name || ' ' || pg_temp.tag(), 'content', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_guest_artist_ids => array[pg_temp.id_of('nadia'), pg_temp.id_of('lou')])
  from (values ('c1'), ('c2')) as v (name);
reset role;
insert into ids select 'a_' || v.name, a.id
  from (values ('c1'), ('c2')) as v (name)
  join public.project_assignments a on a.project_id = pg_temp.id_of(v.name);
insert into ids select v.name || '_t' || t.position, t.id
  from (values ('c1'), ('c2')) as v (name)
  join public.project_titles t on t.project_id = pg_temp.id_of(v.name);
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a_c1'), 'accepted');
select public.respond_to_assignment(pg_temp.id_of('a_c2'), 'accepted');
insert into ids select 'gone', public.add_project_title(pg_temp.id_of('c1'), 'Abandonné');
select public.abandon_project_title(pg_temp.id_of('gone'), 'Pas retenu');
insert into ids select 'bare', public.add_project_title(pg_temp.id_of('c1'), 'Sans sortie');
select public.ensure_project_title_master(pg_temp.id_of('c1_t1'));
select public.ensure_project_title_master(pg_temp.id_of('c1_t2'));
reset role;
insert into public.project_plans (organization_id, project_id, launched_by)
values (pg_temp.id_of('org'), pg_temp.id_of('c1'), pg_temp.id_of('owner_person'));
insert into ids select 'r1', id from public.releases where project_title_id = pg_temp.id_of('c1_t1');
insert into ids select 'r2', id from public.releases where project_title_id = pg_temp.id_of('c1_t2');

-- Before the validation ---------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', 'Clip') $$,
  'P0001', 'strategy_not_validated', 'before the validation, the Brief''s own writes apply');
reset role;
update public.project_stages s set state = 'validated'
  from public.stage_definitions d
 where d.id = s.stage_definition_id
   and s.project_id in (pg_temp.id_of('c1'), pg_temp.id_of('c2'))
   and d.key in ('framing', 'launch_strategy');

-- Who adds ------------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', 'Clip') $$,
  '42501', 'not_the_project_owner', 'only the project''s owner adds an action, not the direction');
reset role;
select pg_temp.act_as(pg_temp.id_of('outsider'));
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', 'Clip') $$,
  'P0002', 'project_not_found', 'another organization does not even see the project');
reset role;

-- An action of the whole project ---------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select a.kind || '_common', a.id
  from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', '  Clip commun  ', null, -7, null, 'launch') a;
insert into ids select a.kind || '_common', a.id
  from public.add_marketing_action(pg_temp.id_of('c1'), 'influence', 'Influence', null, -14, null, 'period') a;
reset role;
select is((select concat_ws('|', title, action_type, release_id is null, release_offset_days,
                            release_end_offset_days is null, timing_kind, lever_id is null)
             from public.strategy_deliverables where id = pg_temp.id_of('deliverable_common')),
  'Clip commun|clip|t|-7|t|launch|t', 'a content is a line of the Brief, with no release');
select is((select count(*)::int from public.deliverable_titles
            where strategy_deliverable_id = pg_temp.id_of('deliverable_common')),
  0, 'it targets the whole project (no row)');
select is((select concat_ws('|', label, action_type, family, state, review_status, source_type,
                            no_deliverables, title_id is null, release_id is null)
             from public.levers where id = pg_temp.id_of('lever_common')),
  'Influence|influence|promotion_distribution|selected|confirmed|manual|t|t|t',
  'a campaign is a lever without content, as the Brief writes it');
select is((select array[release_offset_days, release_end_offset_days] from public.levers
            where id = pg_temp.id_of('lever_common')),
  array[-14, -7], 'a dated period whose end nobody said runs seven days');
select is((select created_by from public.levers where id = pg_temp.id_of('lever_common')),
  pg_temp.id_of('owner_person'), 'signed by its author');

-- An action of one title -----------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select 'title_clip', a.id
  from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', 'Clip', pg_temp.id_of('c1_t1'), 21, null, 'launch') a;
insert into ids select 'title_press', a.id
  from public.add_marketing_action(pg_temp.id_of('c1'), 'press', 'Presse', pg_temp.id_of('c1_t2')) a;
insert into ids select 'title_event', a.id
  from public.add_marketing_action(pg_temp.id_of('c1'), 'event', 'Live', pg_temp.id_of('bare'), 14) a;
reset role;
select isnt(pg_temp.id_of('r1'), null, 'title 1 has its release');
select is((select release_id from public.strategy_deliverables where id = pg_temp.id_of('title_clip')),
  pg_temp.id_of('r1'), 'a content for a title counts from the title''s release');
select is((select string_agg(scope || ':' || title_id, ',') from public.deliverable_titles
            where strategy_deliverable_id = pg_temp.id_of('title_clip')),
  'titles:' || pg_temp.id_of('c1_t1'), 'and targets that title');
select isnt(pg_temp.id_of('r2'), null, 'title 2 has its release');
select is((select array[title_id, release_id] from public.levers where id = pg_temp.id_of('title_press')),
  array[pg_temp.id_of('c1_t2'), pg_temp.id_of('r2')], 'a campaign carries its title and its release');
select is((select concat_ws('|', title_id = pg_temp.id_of('bare'), release_id is null, release_offset_days,
                            timing_kind is null, family)
             from public.levers where id = pg_temp.id_of('title_event')),
  't|t|14|t|experiences_activations', 'a title without a release: the action has none either');

-- Refusals ---------------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', 'Clip', pg_temp.id_of('c2_t1')) $$,
  'P0002', 'title_not_found', 'never the title of another project');
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'press', 'Presse', pg_temp.id_of('gone')) $$,
  'P0001', 'title_abandoned', 'nor an abandoned title');
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'capsule', 'Capsule') $$,
  '23514', 'invalid_input', 'an unknown type is refused');
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', '   ') $$,
  '23514', 'invalid_input', 'an action has a name');
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', repeat('x', 201)) $$,
  '23514', 'invalid_input', 'of 200 characters at most');
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', 'Clip', null, 366) $$,
  '23514', 'invalid_input', 'never further than a year');
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'influence', 'Influence', null, -4, -14, 'period') $$,
  '23514', 'invalid_input', 'never an end before its start');
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c1'), 'clip', 'Clip', null, -4, null, 'someday') $$,
  '23514', 'invalid_input', 'three sorts only');

-- levers.title_id is read, never written directly.
select is((select title_id from public.levers where id = pg_temp.id_of('title_press')),
  pg_temp.id_of('c1_t2'), 'who sees the project reads a campaign''s title');
select throws_ok($$ update public.levers set title_id = pg_temp.id_of('c1_t1')
                     where id = pg_temp.id_of('title_press') $$,
  '42501', null, 'nobody writes it directly');
select throws_ok($$ insert into public.levers (organization_id, project_id, label, family, state, title_id)
                    values (pg_temp.id_of('org'), pg_temp.id_of('c1'), 'Presse', 'promotion_distribution',
                            'selected', pg_temp.id_of('c1_t1')) $$,
  '42501', null, 'nor with a new lever');
reset role;

-- Begun or not -----------------------------------------------------------------------
select is((select count(*)::int from public.design_sheets s
             join public.design_deliverables d on d.id = s.design_deliverable_id
            where d.strategy_deliverable_id = pg_temp.id_of('deliverable_common')),
  1, 'a content is born with its Fiche');
select pg_temp.act_as(pg_temp.id_of('owner'));
select is(public.marketing_action_begun('deliverable', pg_temp.id_of('deliverable_common')),
  false, 'an empty Fiche is not a work');
select is(public.marketing_action_begun('lever', pg_temp.id_of('title_press')),
  false, 'a new campaign has none');
reset role;
select pg_temp.act_as(pg_temp.id_of('outsider'));
select is(public.marketing_action_begun('lever', pg_temp.id_of('title_press')),
  null, 'nothing is said to who does not see the project');
reset role;

-- Removed ----------------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.remove_marketing_action('lever', pg_temp.id_of('title_press')) $$,
  '42501', 'not_the_project_owner', 'only the owner removes an action');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into public.budget_lines (organization_id, project_id, label, amount_cents, status, deliverable_id)
values (pg_temp.id_of('org'), pg_temp.id_of('c1'), 'Clip commun', 50000, 'planned', pg_temp.id_of('deliverable_common'));
insert into public.budget_lines (organization_id, project_id, label, amount_cents, status, lever_id)
values (pg_temp.id_of('org'), pg_temp.id_of('c1'), 'Influence', 30000, 'planned', pg_temp.id_of('lever_common'));
select lives_ok($$ select public.remove_marketing_action('deliverable', pg_temp.id_of('deliverable_common')) $$,
  'a content nobody worked on goes, its estimate is no work');
select lives_ok($$ select public.remove_marketing_action('lever', pg_temp.id_of('lever_common')) $$,
  'a campaign too');
select throws_ok($$ select public.remove_marketing_action('lever', pg_temp.id_of('lever_common')) $$,
  'P0001', 'action_not_found', 'once removed, it is no action any more');
select throws_ok($$ select public.remove_marketing_action('need', pg_temp.id_of('title_press')) $$,
  '23514', 'invalid_input', 'an action is a deliverable or a lever');
reset role;
select is((select count(*)::int from public.strategy_deliverables where id = pg_temp.id_of('deliverable_common'))
          + (select count(*)::int from public.design_deliverables
              where strategy_deliverable_id = pg_temp.id_of('deliverable_common'))
          + (select count(*)::int from public.design_sheets
              where project_id = pg_temp.id_of('c1') and title = 'Clip commun'),
  0, 'the content, its Conception line and its empty Fiche are gone');
select is((select state from public.levers where id = pg_temp.id_of('lever_common')),
  'rejected', 'the campaign is set aside, never deleted');
select is((select count(*)::int from public.budget_lines where project_id = pg_temp.id_of('c1')),
  0, 'both planned estimates are erased');

-- Started: kept ------------------------------------------------------------------------
update public.design_sheets set concept = 'Une rue, la nuit', updated_by = pg_temp.id_of('owner_person')
 where design_deliverable_id = (select id from public.design_deliverables
                                 where strategy_deliverable_id = pg_temp.id_of('title_clip'));
insert into public.marketing_activations
  (organization_id, project_id, kind, mode, title, source_kind, lever_id)
values (pg_temp.id_of('org'), pg_temp.id_of('c1'), 'press', 'internal', 'Presse', 'lever', pg_temp.id_of('title_press'));
insert into public.budget_lines (organization_id, project_id, label, amount_cents, status, lever_id)
values (pg_temp.id_of('org'), pg_temp.id_of('c1'), 'Salle', 80000, 'committed', pg_temp.id_of('title_event'));
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.remove_marketing_action('deliverable', pg_temp.id_of('title_clip')) $$,
  'P0001', 'action_started', 'a Fiche somebody wrote keeps its content');
select throws_ok($$ select public.remove_marketing_action('lever', pg_temp.id_of('title_press')) $$,
  'P0001', 'action_started', 'an activation keeps its campaign');
select throws_ok($$ select public.remove_marketing_action('lever', pg_temp.id_of('title_event')) $$,
  'P0001', 'action_started', 'a committed expense too');
reset role;

-- Archived, deleted ----------------------------------------------------------------------
update public.projects set archived_at = now() where id = pg_temp.id_of('c2');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select * from public.add_marketing_action(pg_temp.id_of('c2'), 'clip', 'Clip') $$,
  'P0001', 'project_archived', 'an archived project takes no action');
reset role;
-- A title's release plan holds it (no cascade): emptied first, as
-- delete_project_row does.
delete from public.title_release_plan_events where project_id = pg_temp.id_of('c1');
delete from public.title_release_plan_versions where project_id = pg_temp.id_of('c1');
delete from public.title_release_plans where title_id = pg_temp.id_of('bare');
delete from public.project_titles where id = pg_temp.id_of('bare');
select is((select concat_ws('|', title_id is null, project_id = pg_temp.id_of('c1'), state)
             from public.levers where id = pg_temp.id_of('title_event')),
  't|t|selected', 'a title deleted leaves its campaign to the whole project');
select lives_ok($$ select public.delete_project_row(pg_temp.id_of('c1')) $$,
  'a project with titled actions is still deleted whole');
select is((select count(*)::int from public.levers where project_id = pg_temp.id_of('c1')),
  0, 'its actions with it');

select * from finish();
rollback;
