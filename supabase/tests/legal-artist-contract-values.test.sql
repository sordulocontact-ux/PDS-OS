-- Le Juridique après le Dossier, lot 3 (20261206160201_legal_artist_contract_values.sql):
-- the « Contrat d'artiste » nature, a deal's values written in the contract before it is
-- generated (set_legal_agreement_value), and a person's details moving the projects that
-- read them. Run with `supabase test db`.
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
  ('manager', pg_temp.new_user('artist-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = 'project_manager'
 where m.person_id = (select person_id from public.accounts where id = pg_temp.id_of('manager'));
insert into ids select 'manager_person', person_id from public.accounts
 where id = pg_temp.id_of('manager');

insert into public.projects (organization_id, title, type, music_format, owner_person_id)
values (pg_temp.id_of('org'), 'Artiste ' || (select v from vars where k = 'tag'), 'music_release',
        'single', pg_temp.id_of('manager_person'));
insert into ids select 'project', id from public.projects
 where title = 'Artiste ' || (select v from vars where k = 'tag');
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.id_of('org'), 'person', 'Mona ' || (select v from vars where k = 'tag'),
        array['artist']);
insert into ids select 'mona', id from public.network_contacts
 where name = 'Mona ' || (select v from vars where k = 'tag');
-- Mona is a person of the project's legal file (the main artist).
insert into public.legal_project_contacts (organization_id, project_id, contact_id, role)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('mona'), 'performer');

select pg_temp.act_as(pg_temp.id_of('manager'));

-- 1. « Contrat d'artiste » is a nature; its contract is an artist's.
select lives_ok($$ select public.decide_legal_agreement(pg_temp.id_of('project'), 'mona',
  pg_temp.id_of('mona'), array['performer'], 'agreement', 'artist_contract', null, null, null) $$,
  'the main artist gets a « Contrat d''artiste »');
select is((select agreement_nature || '|' || contract_type from public.legal_agreement_needs
            where project_id = pg_temp.id_of('project') and contact_id = pg_temp.id_of('mona')),
          'artist_contract|artist', 'the need keeps the nature, an artist contract type');
select is((select decision || '|' || nature from public.legal_agreement_decisions
            where project_id = pg_temp.id_of('project') and contact_id = pg_temp.id_of('mona')),
          'agreement|artist_contract', 'the decision keeps it too');
select lives_ok($$ select public.set_legal_project_rules(pg_temp.id_of('project'), false,
  'artist_contract', null) $$, 'a project''s rule may propose it');
insert into ids select 'need', id from public.legal_agreement_needs
 where project_id = pg_temp.id_of('project') and contact_id = pg_temp.id_of('mona');

-- 2. A deal's value written in the contract, before it is generated.
select lives_ok($$ select public.set_legal_agreement_value(pg_temp.id_of('need'), 'deal.duration',
  '  3 ans  ') $$, 'the duration is written in the contract');
select is((select typed_values ->> 'deal.duration' from public.legal_agreement_needs
            where id = pg_temp.id_of('need')), '3 ans', 'kept trimmed, on the agreement');
select public.set_legal_agreement_value(pg_temp.id_of('need'), 'deal.exclusivity', 'Exclusive');
select public.set_legal_agreement_value(pg_temp.id_of('need'), 'deal.duration', '');
select is((select typed_values from public.legal_agreement_needs where id = pg_temp.id_of('need')),
          '{"deal.exclusivity": "Exclusive"}'::jsonb, 'an empty value takes the field out');
select throws_ok($$ select public.set_legal_agreement_value(pg_temp.id_of('need'),
  'personne.adresse', '1 rue X') $$, '22023', 'contract_field_invalid',
  'a value with a source (the fiche) is never typed here');
select throws_ok($$ select public.set_legal_agreement_value(pg_temp.id_of('need'),
  'titre.nom', 'X') $$, '22023', 'contract_field_invalid',
  'a title''s name comes from the title, never typed');
select throws_ok($$ select public.set_legal_agreement_value(pg_temp.id_of('need'),
  'deal.duration', repeat('x', 2001)) $$, '22023', 'contract_value_too_long',
  'a value stays a value');

-- 3. Generated: the contract keeps what it was given.
reset role;
insert into public.contracts (organization_id, title, type, status, project_id, owner_person_id)
values (pg_temp.id_of('org'), 'Contrat d''artiste — Mona', 'artist', 'draft',
        pg_temp.id_of('project'), pg_temp.id_of('manager_person'));
update public.legal_agreement_needs n
   set contract_id = (select c.id from public.contracts c
                       where c.project_id = pg_temp.id_of('project') limit 1)
 where n.id = pg_temp.id_of('need');
select pg_temp.act_as(pg_temp.id_of('manager'));
select throws_ok($$ select public.set_legal_agreement_value(pg_temp.id_of('need'),
  'deal.duration', '2 ans') $$, 'P0001', 'agreement_already_generated',
  'after generation, the value changes by a clause, never here');

-- 4. Rights: someone without manage_legal writes nothing.
reset role;
insert into ids values
  ('outsider', pg_temp.new_user('outsider-' || (select v from vars where k = 'tag') || '@pds.test'));
select pg_temp.act_as(pg_temp.id_of('outsider'));
select throws_ok($$ select public.set_legal_agreement_value(pg_temp.id_of('need'),
  'deal.duration', '2 ans') $$, '42501', 'forbidden', 'a stranger writes nothing');

-- 5. A person's details written move the version of the projects reading them.
reset role;
insert into public.contact_legal_details (contact_id, organization_id, details)
values (pg_temp.id_of('mona'), pg_temp.id_of('org'), '{"address": "3 rue Bichat"}');
select ok((select tables ? 'contact_legal_details' from public.project_live
            where project_id = pg_temp.id_of('project')),
          'a fiche''s details stamp their table in the projects reading them');
select ok((select (tables ->> 'contact_legal_details')::bigint = version from public.project_live
            where project_id = pg_temp.id_of('project')),
          'at the project''s version: the views reading them are read again');

select * from finish();
rollback;
