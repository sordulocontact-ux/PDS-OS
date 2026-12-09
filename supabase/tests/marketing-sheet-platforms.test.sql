-- Retours de Sacha du 07/12/2026, publication d'un contenu (20261207100201, 100301):
-- the platforms are chosen in the Fiche; a Fiche validated before is completed by the
-- project's owner where the publication needs them, without reopening it.
-- Simulation only, rolled back. Run with `supabase test db`.
begin;
select plan(6);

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
  ('director', pg_temp.new_user('mp-director-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('owner', pg_temp.new_user('mp-owner-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('da', pg_temp.new_user('mp-da-' || (select v from vars where k = 'tag') || '@pds.test'));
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
  'MP ' || (select v from vars where k = 'tag'), 'content');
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
select set_config('request.jwt.claims',
  json_build_object('sub', pg_temp.id_of('director'), 'role', 'authenticated')::text, true);
update public.design_submissions set status = 'approved', closed_at = now()
 where id = pg_temp.id_of('sub');
reset role;
insert into vars select 'edited', updated_at::text from public.design_sheets where id = pg_temp.id_of('sheet');

-- Platforms of a validated Fiche, completed at the publication (20261207100201/100301) ----
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.set_design_sheet_platforms(pg_temp.id_of('sheet'), array['youtube']) $$,
                 '42501', null, 'only the owner (or the Fiche''s writer) names them');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.set_design_sheet_platforms(pg_temp.id_of('sheet'), array[]::text[]) $$,
                 'P0001', 'platforms_required', 'at least one platform');
select throws_ok($$ select public.set_design_sheet_platforms(pg_temp.id_of('sheet'), array['myspace']) $$,
                 'P0001', 'platforms_required', 'a known platform only');
select lives_ok($$ select public.set_design_sheet_platforms(pg_temp.id_of('sheet'), array['youtube', 'instagram', 'youtube']) $$,
                'the owner names the platforms of an older Fiche');
reset role;
select is((select platforms from public.design_sheets where id = pg_temp.id_of('sheet')),
          array['instagram', 'youtube'], 'written once each');
select is((select updated_at::text from public.design_sheets where id = pg_temp.id_of('sheet')),
          (select v from vars where k = 'edited'), 'the validated Fiche is not reopened');
select * from finish();
rollback;
