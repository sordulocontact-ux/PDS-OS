-- Juridique d'un collectif (20261203190301): the participation's template
-- of the rule « Invité en featuring », chosen once by the direction at the
-- Confirmation (validate_contracts), a validated template for a performer
-- only; the guests' agreements still without a template take it, never
-- one already generated. Run with `supabase test db`.
begin;
select plan(9);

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
  ('owner', pg_temp.new_user('owner-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id where name in ('director', 'owner');
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.id_of(text), pg_temp.tag() to authenticated;

insert into public.projects (organization_id, title, type, music_format, owner_person_id, collective)
values (pg_temp.id_of('org'), 'GT ' || pg_temp.tag(), 'music_release', 'album', pg_temp.id_of('owner_person'), true);
insert into ids select 'project', id from public.projects where title = 'GT ' || pg_temp.tag();
insert into public.contract_templates (organization_id, series_id, version, name, type, roles, body, status, validated_at)
values (pg_temp.id_of('org'), gen_random_uuid(), 1, 'Invité ' || pg_temp.tag(), 'artist', array['performer'],
        'Corps', 'validated', now()),
       (pg_temp.id_of('org'), gen_random_uuid(), 1, 'Brouillon ' || pg_temp.tag(), 'artist', array['performer'],
        'Corps', 'draft', null),
       (pg_temp.id_of('org'), gen_random_uuid(), 1, 'Édition ' || pg_temp.tag(), 'publishing', array['composer'],
        'Corps', 'validated', now());
insert into ids select 'guest_t', id from public.contract_templates where name = 'Invité ' || pg_temp.tag();
insert into ids select 'draft_t', id from public.contract_templates where name = 'Brouillon ' || pg_temp.tag();
insert into ids select 'edition_t', id from public.contract_templates where name = 'Édition ' || pg_temp.tag();
-- Two guests' agreements: one waiting for its template, one generated.
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.id_of('org'), 'person', 'Aya ' || pg_temp.tag(), '{artist}'),
       (pg_temp.id_of('org'), 'person', 'Malo ' || pg_temp.tag(), '{artist}');
insert into ids select 'aya', id from public.network_contacts where name = 'Aya ' || pg_temp.tag();
insert into ids select 'malo', id from public.network_contacts where name = 'Malo ' || pg_temp.tag();
insert into public.legal_agreement_needs (organization_id, project_id, contact_id, roles, contract_type,
                                          agreement_nature, template_id)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('aya'), array['performer'], 'other',
        'participation', null),
       (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('malo'), array['performer'], 'artist',
        'participation', pg_temp.id_of('guest_t'));

-- Rights ----------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.set_legal_guest_template(pg_temp.id_of('project'), pg_temp.id_of('guest_t')) $$,
                 '42501', null, 'the project''s owner never chooses the template');
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.set_legal_guest_template(pg_temp.id_of('project'), pg_temp.id_of('draft_t')) $$,
                 '22023', 'mapping_template_not_validated', 'only a validated template');
select throws_ok($$ select public.set_legal_guest_template(pg_temp.id_of('project'), pg_temp.id_of('edition_t')) $$,
                 '22023', 'mapping_template_incompatible', 'only a performer''s template');
select lives_ok($$ select public.set_legal_guest_template(pg_temp.id_of('project'), pg_temp.id_of('guest_t')) $$,
                'the direction chooses the participation''s template');
reset role;
select is((select guest_template_id from public.legal_project_rules where project_id = pg_temp.id_of('project')),
          pg_temp.id_of('guest_t'), 'the rule carries it');
select is((select guest_template_by from public.legal_project_rules where project_id = pg_temp.id_of('project')),
          pg_temp.id_of('director_person'), 'signed by who chose it');
select is((select template_id from public.legal_agreement_needs where contact_id = pg_temp.id_of('aya')),
          pg_temp.id_of('guest_t'), 'a guest''s agreement without a template takes it');
select is((select contract_type from public.legal_agreement_needs where contact_id = pg_temp.id_of('aya')),
          'artist', 'with the template''s type');

-- The project's rules set at the Confirmation keep it.
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.set_legal_project_rules(pg_temp.id_of('project'), false, 'participation', null);
reset role;
select is((select guest_template_id from public.legal_project_rules where project_id = pg_temp.id_of('project')),
          pg_temp.id_of('guest_t'), 'the Confirmation''s rules never erase the template');

select * from finish();
rollback;
