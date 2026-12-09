-- Retours de Sacha du 07/12/2026, retombées presse (20261207100401): a coverage is a
-- publication — its media (the target), its type, its date, its link if any. Without a
-- link it is accepted once it says its media, its type and its date. Simulation only,
-- rolled back. Run with `supabase test db`.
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
  ('director', pg_temp.new_user('cv-director-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('owner', pg_temp.new_user('cv-owner-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('da', pg_temp.new_user('cv-da-' || (select v from vars where k = 'tag') || '@pds.test'));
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
  'CV ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.prj(), pg_temp.id_of('owner_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');
reset role;
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.org(), 'organization', 'Radio CV ' || (select v from vars where k = 'tag'), array['media']);
insert into ids select 'media', id from public.network_contacts where name = 'Radio CV ' || (select v from vars where k = 'tag');
select pg_temp.act_as(pg_temp.id_of('owner'));
insert into public.marketing_activations (organization_id, project_id, kind, mode, title)
values (pg_temp.org(), pg_temp.prj(), 'press', 'internal', 'RP');
insert into ids select 'press', id from public.marketing_activations where project_id = pg_temp.prj() and title = 'RP';
insert into public.activation_targets (organization_id, project_id, activation_id, contact_id)
values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('press'), pg_temp.id_of('media'));
insert into ids select 'target', id from public.activation_targets where activation_id = pg_temp.id_of('press');
grant execute on function pg_temp.id_of(text) to authenticated;

select lives_ok($$ insert into public.activation_evidence (organization_id, project_id, activation_id, target_id, kind, coverage_type, declared_on, declared_source)
                   values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('press'), pg_temp.id_of('target'), 'coverage', 'interview', current_date, 'internal') $$,
                'an interview without a link: its media, its type and its date suffice');
select throws_ok($$ insert into public.activation_evidence (organization_id, project_id, activation_id, target_id, kind, coverage_type, declared_source)
                    values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('press'), pg_temp.id_of('target'), 'coverage', 'article', 'internal') $$,
                 '23514', null, 'without its date nor link, refused');
select throws_ok($$ insert into public.activation_evidence (organization_id, project_id, activation_id, target_id, kind, coverage_type, declared_on, declared_source)
                    values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('press'), pg_temp.id_of('target'), 'coverage', 'podcast', current_date, 'internal') $$,
                 '23514', null, 'a known type only');
select throws_ok($$ insert into public.activation_evidence (organization_id, project_id, activation_id, target_id, kind, coverage_type, url, declared_source)
                    values (pg_temp.org(), pg_temp.prj(), pg_temp.id_of('press'), pg_temp.id_of('target'), 'publication', 'article', 'https://example.com/a', 'internal') $$,
                 '23514', null, 'a type only for a coverage');
reset role;
select is((select coverage_type || ' ' || (declared_on = current_date)::text from public.activation_evidence
            where activation_id = pg_temp.id_of('press')), 'interview true', 'the type and the date are kept');
select * from finish();
rollback;
