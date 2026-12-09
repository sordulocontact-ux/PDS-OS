-- Parcours Marketing, lot 2 « la Fiche en cartes » (20261206100301): the
-- direction's validation of a Fiche sends it to the Production by itself,
-- once, in the validator's name; a sheet validated before keeps its
-- owner's « Transférer en Production ». Simulation only, rolled back.
-- Run with `supabase test db`.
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
insert into ids values
  ('director', pg_temp.new_user('mt-director-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('owner', pg_temp.new_user('mt-owner-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('da', pg_temp.new_user('mt-da-' || (select v from vars where k = 'tag') || '@pds.test'));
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
  'MT ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.prj(), pg_temp.id_of('owner_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');
reset role;
with x as (insert into public.levers (organization_id, project_id, label, family, state)
           values (pg_temp.org(), pg_temp.prj(), 'Création', 'creation_content', 'selected') returning id)
insert into ids select 'lever', id from x;
with x as (insert into public.strategy_deliverables (organization_id, project_id, lever_id, title, quantity)
           values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('lever'), 'Clip', 1),
                  (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('lever'), 'Teaser', 1) returning id, title)
insert into ids select 'sd_' || lower(title), id from x;
insert into ids select 'clip', d.id from public.design_deliverables d
 where d.strategy_deliverable_id = pg_temp.id_of('sd_clip');
insert into ids select 'teaser', d.id from public.design_deliverables d
 where d.strategy_deliverable_id = pg_temp.id_of('sd_teaser');
update public.project_stages s set state = 'validated'
  from public.stage_definitions d
 where d.id = s.stage_definition_id and s.project_id = pg_temp.prj()
   and d.key in ('framing', 'launch_strategy');
-- The sheets of the validated Stratégie, as PDS Mic 32 has them: the
-- Conception not opened yet.
delete from public.design_sheets where project_id = pg_temp.prj();
with s as (insert into public.design_sheets (organization_id, project_id, design_deliverable_id, kind, title)
           values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('clip'), 'single', 'Clip') returning id)
insert into ids select 'sheet', id from s;
with s as (insert into public.design_sheets (organization_id, project_id, design_deliverable_id, kind, title)
           values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('teaser'), 'single', 'Teaser') returning id)
insert into ids select 'sheet2', id from s;

create function pg_temp.sheet_responsible(p uuid) returns uuid language sql as $$
  select person_id from public.design_assignments
   where scope = 'sheet' and sheet_id = p and ended_at is null $$;
grant execute on function pg_temp.sheet_responsible(uuid) to authenticated;

-- The Conception open, a version of the sheet submitted ---------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.start_design(pg_temp.prj());
reset role;
with x as (insert into public.design_submissions
             (organization_id, project_id, kind, sheet_id, number, sections, snapshot, mode, submitted_by)
           values (pg_temp.org(), pg_temp.prj(), 'sheet', pg_temp.id_of('sheet'), 1, '{sheet}', '{}'::jsonb,
                   'global', pg_temp.id_of('da_person')) returning id)
insert into ids select 'sub', id from x;
select is((select count(*)::int from public.design_handoffs where sheet_id = pg_temp.id_of('sheet')),
          0, 'a version sent is not transferred');

-- Validated: it leaves for the Production ------------------------------------------
select set_config('request.jwt.claims',
  json_build_object('sub', pg_temp.id_of('director'), 'role', 'authenticated')::text, true);
update public.design_submissions set status = 'approved', closed_at = now()
 where id = pg_temp.id_of('sub');
select is((select count(*)::int from public.design_handoffs
            where sheet_id = pg_temp.id_of('sheet') and submission_id = pg_temp.id_of('sub')),
          1, 'the validation transfers the version');
select is((select confirmed_by from public.design_handoffs where submission_id = pg_temp.id_of('sub')),
          pg_temp.id_of('director_person'), '… in the validator''s name');
select is((select s.state from public.project_stages s join public.stage_definitions d on d.id = s.stage_definition_id
            where s.project_id = pg_temp.prj() and d.key = 'production'),
          'in_progress', 'the first transfer opens the Production');
update public.design_submissions set closed_at = now() where id = pg_temp.id_of('sub');
update public.design_submissions set status = 'approved' where id = pg_temp.id_of('sub');
select is((select count(*)::int from public.design_handoffs where submission_id = pg_temp.id_of('sub')),
          1, 'never twice');

select * from finish();
rollback;
