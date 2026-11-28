-- PDS MIC 3 (08, 09), 20261128190101_agreement_decisions.sql: each person's
-- contractual decision saved alone, with or without a contact; the nature of
-- an agreement; « envoyée » refused without the person's page link.
begin;
select plan(14);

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

reset role;
insert into public.projects (organization_id, title, type, music_format, owner_person_id)
values (pg_temp.id_of('org'), 'Décisions ' || (select v from vars where k = 'tag'), 'music_release',
        'single', pg_temp.id_of('manager_person'));
insert into ids select 'project', id from public.projects
 where title = 'Décisions ' || (select v from vars where k = 'tag');
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.id_of('org'), 'person', 'Fleetzy ' || (select v from vars where k = 'tag'),
        array['musician']);
insert into ids select 'fleetzy', id from public.network_contacts
 where name = 'Fleetzy ' || (select v from vars where k = 'tag');

select pg_temp.act_as(pg_temp.id_of('manager'));

-- A person without a contact: the decision is kept on its own.
select lives_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'silly raiito',
  null, array['composer'], 'agreement', 'instrumental_licence', null, null, null) $$,
  'a person without a contact gets an agreement of a nature, without any template');
select is((select decision || '|' || nature from public.legal_agreement_decisions
            where project_id = pg_temp.id_of('project') and person_key = 'silly raiito'),
          'agreement|instrumental_licence', 'the decision and its nature are kept');
select throws_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'seysey',
  null, '{}', 'agreement', 'loan', null, null, null) $$,
  '22023', 'agreement_nature_invalid', 'an agreement has a known nature');
select throws_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'seysey',
  null, '{}', 'not_needed', null, '  ', null, null) $$,
  'P0001', 'mapping_reason_required', '« Pas d''accord nécessaire » says why');
select throws_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'seysey',
  null, '{}', 'not_needed', null, 'Déjà payé', null, null) $$,
  'P0001', 'mapping_reason_only_paid', '« déjà payé » alone is never a reason');

-- With a contact: the need or the reason follows, at once, alone.
select lives_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'fleetzy',
  pg_temp.id_of('fleetzy'), array['composer'], 'not_needed', null,
  'Sa contribution est couverte par un accord existant.', null, null) $$,
  'Fleetzy: « Pas d''accord nécessaire » with why, the others untreated');
select is((select reason from public.legal_no_agreement_reasons
            where project_id = pg_temp.id_of('project') and contact_id = pg_temp.id_of('fleetzy')),
          'Sa contribution est couverte par un accord existant.',
          'the reason is kept where every reader looks');
select is((select count(*)::int from public.legal_agreement_decisions
            where project_id = pg_temp.id_of('project')), 2,
          'each decision is its own row, nothing waits for a global confirmation');

select lives_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'fleetzy',
  pg_temp.id_of('fleetzy'), array['composer'], 'agreement', 'instrumental_licence', null, null,
  150000) $$, 'the decision changes into an agreement');
select is((select agreement_nature || '|' || contract_type || '|' || fee_cents::text
             from public.legal_agreement_needs
            where project_id = pg_temp.id_of('project') and contact_id = pg_temp.id_of('fleetzy')),
          'instrumental_licence|license|150000', 'the need takes the nature, no template');
select is((select count(*)::int from public.legal_no_agreement_reasons
            where project_id = pg_temp.id_of('project')), 0, 'the former reason is gone');

select public.decide_legal_agreement(pg_temp.id_of('project'), 'fleetzy',
  pg_temp.id_of('fleetzy'), array['composer'], 'to_confirm', 'licence', 'ignored', null, null);
select is((select count(*)::int from public.legal_agreement_needs
            where project_id = pg_temp.id_of('project')), 0,
          '« À confirmer »: no contract planned, no nature, no reason kept');

-- « Envoyée » needs the person's page link.
insert into ids select 'form', form_id from public.prepare_legal_form(
  pg_temp.id_of('project'), pg_temp.id_of('fleetzy'), 'Fleetzy', array['composer'], '{}',
  '{}'::jsonb, 2);
select throws_ok($$ select public.set_legal_form_state(pg_temp.id_of('form'), 'sent') $$,
  'P0001', 'legal_form_link_missing', 'no « envoyée » without a real link');

-- Nobody signed in decides nothing.
reset role;
select set_config('request.jwt.claims', '', true);
set local role authenticated;
select throws_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'pbl',
  null, '{}', 'to_confirm', null, null, null, null) $$,
  '42501', 'forbidden', 'a decision needs manage_legal on a project seen');

select * from finish();
rollback;
