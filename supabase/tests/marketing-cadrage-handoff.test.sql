-- Audit Marketing du 03/12/2026 (20261203190101, 20261203190201):
-- a sheet transferred to the Production arrives there whatever its
-- deliverable's origin (the transfer gives a Conception's own deliverable
-- its line in strategy_deliverables, linked, never a second deliverable);
-- the Cadrage's validation writes the release date and the envelope it
-- confirmed on the project, the one source every module reads.
-- Run with `supabase test db`.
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
  ('da', pg_temp.new_user('da-' || (select v from vars where k = 'tag') || '@pds.test'));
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
  'MK ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.prj(), pg_temp.id_of('owner_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');
reset role;

-- The Cadrage writes what it decided --------------------------------------------
update public.projects set due_date = null, budget_cents = null where id = pg_temp.prj();
insert into public.field_values (organization_id, project_id, deliverable, field_key, value, status, source_type)
values (pg_temp.org(), pg_temp.prj(), 'brief', 'target_date', '"2027-03-03"', 'confirmed', 'manual'),
       (pg_temp.org(), pg_temp.prj(), 'brief', 'budget_envelope', '{"cents": 1500000, "certainty": "estimated"}',
        'confirmed', 'manual');
update public.project_stages s set state = 'validated'
  from public.stage_definitions d
 where d.id = s.stage_definition_id and s.project_id = pg_temp.prj() and d.key = 'framing';
select is((select due_date from public.projects where id = pg_temp.prj()), '2027-03-03'::date,
          'the validated Cadrage writes the release date on the project');
select is((select budget_cents from public.projects where id = pg_temp.prj()), 1500000::bigint,
          'and the envelope it confirmed, even estimated');
select is((select reason from public.budget_revisions
            where target_id = pg_temp.prj() order by created_at desc limit 1),
          'Brief de cadrage validé', 'the budget''s history says why');

-- Reopened, then validated again with « à définir plus tard »: the envelope stays.
update public.project_stages s set state = 'in_progress'
  from public.stage_definitions d
 where d.id = s.stage_definition_id and s.project_id = pg_temp.prj() and d.key = 'framing';
insert into public.field_values (organization_id, project_id, deliverable, field_key, value, status, source_type)
values (pg_temp.org(), pg_temp.prj(), 'brief', 'budget_envelope', '{"later": true, "due": "2027-01-10"}',
        'confirmed', 'manual'),
       (pg_temp.org(), pg_temp.prj(), 'brief', 'target_date', '"2027-04-07"', 'proposed', 'manual');
update public.project_stages s set state = 'validated'
  from public.stage_definitions d
 where d.id = s.stage_definition_id and s.project_id = pg_temp.prj() and d.key = 'framing';
select is((select budget_cents from public.projects where id = pg_temp.prj()), 1500000::bigint,
          '« à définir plus tard » never empties the envelope');
select is((select due_date from public.projects where id = pg_temp.prj()), '2027-03-03'::date,
          'a date only proposed is not written');

-- A deliverable added in the Conception, transferred ----------------------------------
update public.project_stages s set state = 'validated'
  from public.stage_definitions d
 where d.id = s.stage_definition_id and s.project_id = pg_temp.prj() and d.key = 'launch_strategy';
insert into public.design_deliverables (organization_id, project_id, title, origin, note, format)
values (pg_temp.org(), pg_temp.prj(), 'Session live', 'manual', 'Demandée par l''artiste', 'video');
insert into ids select 'session', id from public.design_deliverables
 where project_id = pg_temp.prj() and title = 'Session live';
insert into ids select 'session_sheet', id from public.design_sheets
 where design_deliverable_id = pg_temp.id_of('session');
update public.design_sheets set delivery_date = '2027-02-20' where id = pg_temp.id_of('session_sheet');
insert into public.design_submissions (organization_id, project_id, kind, sheet_id, number, sections,
                                       snapshot, mode, status, submitted_by, closed_at)
values (pg_temp.org(), pg_temp.prj(), 'sheet', pg_temp.id_of('session_sheet'), 1, array['sheet'],
        '{}'::jsonb, 'global', 'approved', pg_temp.id_of('da_person'), now());
select is((select count(*)::int from public.strategy_deliverables where project_id = pg_temp.prj()), 0,
          'before the transfer, the project has no deliverable of that name');

select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.handoff_design_sheet(pg_temp.id_of('session_sheet')) $$,
                'the owner transfers the sheet of a deliverable added in the Conception');
reset role;
select is((select title || ' · ' || coalesce(format, '∅') || ' · ' || coalesce(due_date::text, '∅')
             || ' · ' || coalesce(lever_id::text, 'hors levier')
             from public.strategy_deliverables where project_id = pg_temp.prj()),
          'Session live · video · 2027-02-20 · hors levier',
          'it becomes a deliverable of the project, named and dated as its sheet says');
select is((select strategy_deliverable_id from public.design_deliverables where id = pg_temp.id_of('session')),
          (select id from public.strategy_deliverables where project_id = pg_temp.prj()),
          'the Conception''s deliverable is linked to it');
select is((select count(*)::int from public.design_deliverables where project_id = pg_temp.prj()), 1,
          'never a second deliverable in the Conception');
select is((select count(*)::int from public.design_sheets where project_id = pg_temp.prj()), 1,
          'nor a second sheet');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.handoff_design_sheet(pg_temp.id_of('session_sheet')) $$,
                 null, 'already_transferred', 'the same version is transferred once');
reset role;

select * from finish();
rollback;
