-- Parcours Marketing, lot 1 « les impasses » (20261206100101,
-- 20261206100201): the responsible créatif designated once with « Écrit
-- aussi les fiches », a sheet designated before the Conception is opened,
-- and the direction's decisions in a campaign (a submitted message, the
-- agency's report) that the journey gives it. Simulation only, rolled back.
-- Run with `supabase test db`.
begin;
select plan(14);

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

-- 1. A sheet designated before the Conception is opened ------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.start_design(pg_temp.prj());
                   select public.assign_design_responsible(pg_temp.prj(), 'sheet',
                     pg_temp.id_of('sheet2'), pg_temp.id_of('director_person')) $$,
                'the owner designates who writes a sheet as soon as the Stratégie is validated');
select is((select s.state from public.project_stages s join public.stage_definitions d on d.id = s.stage_definition_id
            where s.project_id = pg_temp.prj() and d.key = 'design'),
          'in_progress', '… which opens the Conception');

-- 2. The responsible créatif, once, « Écrit aussi les fiches » ------------------
reset role;
select pg_temp.act_as(pg_temp.id_of('da'));
select throws_ok($$ select public.assign_design_creative(pg_temp.prj(), pg_temp.id_of('da_person'), true) $$,
                 '42501', null, 'only the project''s owner designates the responsible créatif');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.assign_design_creative(pg_temp.prj(), pg_temp.id_of('da_person'), true) $$,
                'the owner designates her and says she writes the sheets');
select is((select person_id from public.design_assignments
            where project_id = pg_temp.prj() and scope = 'direction' and ended_at is null),
          pg_temp.id_of('da_person'), 'she is the responsible créatif');
select is(pg_temp.sheet_responsible(pg_temp.id_of('sheet')), pg_temp.id_of('da_person'),
          'a sheet without a responsible is hers');
select is(pg_temp.sheet_responsible(pg_temp.id_of('sheet2')), pg_temp.id_of('director_person'),
          'a sheet given to someone else stays theirs');
select is((select creative_writes_sheets from public.design_workspaces where project_id = pg_temp.prj()),
          true, 'the answer is kept');
reset role;
-- An action added later (a revision of the Brief de sortie): its deliverable,
-- then its sheet (made by the database when it makes one, else here).
with x as (insert into public.strategy_deliverables (organization_id, project_id, lever_id, title, quantity)
           values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('lever'), 'Capsule', 1) returning id)
insert into ids select 'sd_capsule', id from x;
insert into ids select 'capsule', d.id from public.design_deliverables d
 where d.strategy_deliverable_id = pg_temp.id_of('sd_capsule');
insert into public.design_sheets (organization_id, project_id, design_deliverable_id, kind, title)
select pg_temp.org(), pg_temp.prj(), pg_temp.id_of('capsule'), 'single', 'Capsule'
 where not exists (select 1 from public.design_sheets where design_deliverable_id = pg_temp.id_of('capsule'));
insert into ids select 'sheet3', id from public.design_sheets where design_deliverable_id = pg_temp.id_of('capsule');
select is(pg_temp.sheet_responsible(pg_temp.id_of('sheet3')), pg_temp.id_of('da_person'),
          'a sheet created later is hers while the answer is « Oui »');
select is((select assigned_by from public.design_assignments
            where sheet_id = pg_temp.id_of('sheet3') and ended_at is null),
          pg_temp.id_of('owner_person'), '… in the name of the owner who answered');

-- 3. The direction's decisions in a campaign -------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into public.marketing_activations (organization_id, project_id, kind, mode, title)
values (pg_temp.org(), pg_temp.prj(), 'press', 'internal', 'RP interne'),
       (pg_temp.org(), pg_temp.prj(), 'press', 'agency', 'RP agence');
insert into ids select 'press', id from public.marketing_activations where project_id = pg_temp.prj() and title = 'RP interne';
insert into ids select 'rp', id from public.marketing_activations where project_id = pg_temp.prj() and title = 'RP agence';
insert into public.activation_messages (organization_id, project_id, activation_id, target_id, kind, body)
values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('press'), null, 'pitch', 'Modèle commun'),
       (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('press'), null, 'other', 'Brouillon');
insert into ids select 'pitch', id from public.activation_messages where activation_id = pg_temp.id_of('press') and kind = 'pitch';
insert into ids select 'draft', id from public.activation_messages where activation_id = pg_temp.id_of('press') and kind = 'other';
select public.advance_activation_message(pg_temp.id_of('pitch'), 'submit', null, null, null);
insert into public.agency_reports (organization_id, project_id, activation_id, body, received_on)
values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('rp'), 'Bilan RP', current_date);
insert into ids select 'report', id from public.agency_reports where activation_id = pg_temp.id_of('rp');
reset role;

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.advance_activation_message(pg_temp.id_of('draft'), 'validate', null, null, null) $$,
                 '42501', null, 'the direction does not validate a draft that was never submitted');
select throws_ok($$ select public.advance_activation_message(pg_temp.id_of('pitch'), 'cancel', null, null, null) $$,
                 '42501', null, 'nor cancels a message: only its decision is hers');
select lives_ok($$ select public.advance_activation_message(pg_temp.id_of('pitch'), 'validate', null, null, null) $$,
                'the direction validates a submitted message');
select lives_ok($$ select public.decide_agency_report(pg_temp.id_of('report'), 'provisional', null, null) $$,
                'the direction decides the agency''s report');
reset role;

select * from finish();
rollback;
