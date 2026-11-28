-- PDS MIC 3 (02), 20261128191101_framing_agreement_natures.sql: the
-- contractual decision of each person, as the Juridique holds it, read by
-- whoever sees the project (the Cadrage's legal frame and its Brief), kind
-- and nature only; nobody else reads it.
begin;
select plan(6);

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
  ('manager', pg_temp.new_user('nat-manager-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('creative', pg_temp.new_user('nat-creative-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('outsider', pg_temp.new_user('nat-outsider-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = 'project_manager'
 where m.person_id = (select person_id from public.accounts where id = pg_temp.id_of('manager'));
update public.memberships m set status = 'approved', role = 'creative_director'
 where m.person_id in (select person_id from public.accounts
                        where id in (pg_temp.id_of('creative'), pg_temp.id_of('outsider')));
insert into ids select 'manager_person', person_id from public.accounts
 where id = pg_temp.id_of('manager');
insert into ids select 'creative_person', person_id from public.accounts
 where id = pg_temp.id_of('creative');

reset role;
insert into public.projects (organization_id, title, type, music_format, owner_person_id)
values (pg_temp.id_of('org'), 'Natures ' || (select v from vars where k = 'tag'), 'music_release',
        'single', pg_temp.id_of('manager_person'));
insert into ids select 'project', id from public.projects
 where title = 'Natures ' || (select v from vars where k = 'tag');
-- The creative director works on this project (project_creatives): sees it.
insert into public.project_creatives (organization_id, project_id, person_id)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('creative_person'));

-- The manager decides two people the Juridique's way.
select pg_temp.act_as(pg_temp.id_of('manager'));
select public.decide_legal_agreement(pg_temp.id_of('project'), 'danilo', null, array['performer'],
  'agreement', 'licence', null, null, null);
select public.decide_legal_agreement(pg_temp.id_of('project'), 'jo', null, array['provider'],
  'not_needed', null, 'Prestation facturée, cession prévue au devis', null, null);

select is((select count(*)::int from public.project_agreement_natures(pg_temp.id_of('project'))
            where source = 'decision'), 2, 'the manager reads both decisions');

-- A creative director who sees the project: the natures, never the reasons.
reset role;
select pg_temp.act_as(pg_temp.id_of('creative'));
select is((select count(*)::int from public.legal_agreement_decisions
            where project_id = pg_temp.id_of('project')), 0,
          'the Juridique''s table stays closed to a creative director');
select is((select nature from public.project_agreement_natures(pg_temp.id_of('project'))
            where person_key = 'danilo'), 'licence', 'a creative director reads the nature');
select is((select decision from public.project_agreement_natures(pg_temp.id_of('project'))
            where person_key = 'jo'), 'not_needed', 'and « pas d''accord nécessaire »');
select ok(not exists (
  select 1 from public.project_agreement_natures(pg_temp.id_of('project')) n
   where n.nature = 'Prestation facturée, cession prévue au devis'
      or n.decision = 'Prestation facturée, cession prévue au devis'),
  'the reason is never read through the Cadrage');

-- Someone who does not see the project: nothing.
reset role;
select pg_temp.act_as(pg_temp.id_of('outsider'));
select is((select count(*)::int from public.project_agreement_natures(pg_temp.id_of('project'))),
          0, 'nothing for a member who does not see the project');

select * from finish();
rollback;
