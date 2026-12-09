-- Audit du Juridique du 04/12/2026 (B2, B3), 20261206160101_legal_title_fiches_sacem_rule.sql:
-- a title waits for the fiches of its own creators only (legal_title_fiches_done), and
-- the plan's SACEM declaration of a title depends on `fiches:<master>`, never on the
-- project's shared « onboarding » (legal_follow_sacem_items). Run with `supabase test db`.
begin;
select plan(8);

create function pg_temp.new_user(p_email text) returns uuid language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_user_meta_data)
  values (v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          p_email, now(), jsonb_build_object('first_name', split_part(p_email, '@', 1)));
  return v_id;
end $$;
create temp table ids (name text primary key, id uuid) on commit drop;
create function pg_temp.id_of(p_name text) returns uuid language sql as $$
  select id from ids where name = p_name
$$;
create temp table vars (k text primary key, v text) on commit drop;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;

insert into ids values ('manager', pg_temp.new_user('fiches-' || pg_temp.tag() || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
insert into ids select 'manager_person', person_id from public.accounts where id = pg_temp.id_of('manager');
insert into public.projects (organization_id, title, type, music_format, owner_person_id)
values (pg_temp.id_of('org'), 'Fiches ' || pg_temp.tag(), 'music_release', 'ep',
        pg_temp.id_of('manager_person'));
insert into ids select 'project', id from public.projects where title = 'Fiches ' || pg_temp.tag();
insert into public.masters (organization_id, title)
values (pg_temp.id_of('org'), 'Un ' || pg_temp.tag()), (pg_temp.id_of('org'), 'Deux ' || pg_temp.tag());
insert into ids select 'one', id from public.masters where title = 'Un ' || pg_temp.tag();
insert into ids select 'two', id from public.masters where title = 'Deux ' || pg_temp.tag();
insert into public.project_masters (organization_id, project_id, master_id, position)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('one'), 1),
       (pg_temp.id_of('org'), pg_temp.id_of('project'), pg_temp.id_of('two'), 2);

-- Mona composes « Un »; Sami composes « Deux »; Karim only mixes « Un » (no creator).
insert into public.network_contacts (organization_id, kind, name, roles)
values (pg_temp.id_of('org'), 'person', 'Mona ' || pg_temp.tag(), array['songwriter']),
       (pg_temp.id_of('org'), 'person', 'Sami ' || pg_temp.tag(), array['songwriter']);
insert into ids select lower(split_part(name, ' ', 1)), id from public.network_contacts
 where name in ('Mona ' || pg_temp.tag(), 'Sami ' || pg_temp.tag());
insert into public.master_contributors (organization_id, master_id, name, role, contact_id)
values (pg_temp.id_of('org'), pg_temp.id_of('one'), 'Mona', 'composer', pg_temp.id_of('mona')),
       (pg_temp.id_of('org'), pg_temp.id_of('one'), 'Karim', 'mix_engineer', null),
       (pg_temp.id_of('org'), pg_temp.id_of('two'), 'Sami', 'lyricist', pg_temp.id_of('sami'));

create function pg_temp.complete_fiche(p_contact uuid) returns void language sql as $$
  insert into public.legal_forms (organization_id, project_id, contact_id, status, token_hash,
                                  expires_at, definition_version, completed_at)
  values (pg_temp.id_of('org'), pg_temp.id_of('project'), p_contact, 'complete',
          md5(random()::text), now() + interval '30 days', 1, now())
$$;

-- 1. Nothing complete: neither title is free.
select is(public.legal_title_fiches_done(pg_temp.id_of('project'), pg_temp.id_of('one')), false,
          'a creator without a complete fiche holds their title');

-- 2. Mona's fiche frees « Un » only, whatever Sami's and whoever only mixed.
select pg_temp.complete_fiche(pg_temp.id_of('mona'));
select is(public.legal_title_fiches_done(pg_temp.id_of('project'), pg_temp.id_of('one')), true,
          'a title waits for its own creators only (a mixing engineer asks no fiche here)');
select is(public.legal_title_fiches_done(pg_temp.id_of('project'), pg_temp.id_of('two')), false,
          'the other title still waits for its own creator');

-- 3. The plan's SACEM declarations, PDS declaring: each waits for its own title's fiches.
insert into public.legal_plans (organization_id, project_id, status, launched_at)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'active', now());
insert into public.legal_plan_items (organization_id, plan_id, project_id, item_key, kind, master_id,
                                     label, subject, status, depends_on)
select pg_temp.id_of('org'), p.id, pg_temp.id_of('project'), k.key, k.kind, k.master, k.key,
       'T', k.status, k.deps
  from public.legal_plans p,
       (values ('onboarding', 'onboarding', null::uuid, 'action_now', '{}'::text[]),
               ('sacem:' || pg_temp.id_of('one'), 'formality', pg_temp.id_of('one'), 'action_now', '{}'::text[]),
               ('sacem:' || pg_temp.id_of('two'), 'formality', pg_temp.id_of('two'), 'action_now', '{}'::text[]))
         k (key, kind, master, status, deps)
 where p.project_id = pg_temp.id_of('project');
insert into public.legal_project_rules (project_id, organization_id, sacem_managed_outside, updated_by)
values (pg_temp.id_of('project'), pg_temp.id_of('org'), false, pg_temp.id_of('manager_person'));

create function pg_temp.item(p_master text) returns text language sql as $$
  select i.item_key || '|' || i.status || '|' || array_to_string(i.depends_on, ',')
    from public.legal_plan_items i
   where i.project_id = pg_temp.id_of('project') and i.master_id = pg_temp.id_of(p_master)
$$;
select is(pg_temp.item('one'), 'formality:' || pg_temp.id_of('one') || '|action_now|',
          'the rule makes « Un » a declaration, free: its creator''s fiche is complete');
select is(pg_temp.item('two'),
          'formality:' || pg_temp.id_of('two') || '|blocked|fiches:' || pg_temp.id_of('two'),
          '« Deux » waits for its own creator''s fiche, never the shared onboarding');
select ok(not exists (select 1 from public.legal_plan_items
                       where project_id = pg_temp.id_of('project') and 'onboarding' = any (depends_on)),
          'no title depends on the project''s shared fiches');

-- 4. Sami's fiche: the declaration of « Deux » follows when the plan is read again.
select pg_temp.complete_fiche(pg_temp.id_of('sami'));
select is(public.legal_title_fiches_done(pg_temp.id_of('project'), pg_temp.id_of('two')), true,
          'its creator''s fiche frees « Deux »');
update public.legal_plan_items set status = 'waiting_external'
 where project_id = pg_temp.id_of('project') and master_id = pg_temp.id_of('two');
select public.legal_follow_sacem_items(pg_temp.id_of('project'));
select is(pg_temp.item('two'), 'formality:' || pg_temp.id_of('two') || '|action_now|',
          'once free, the declaration waits for nothing');

select * from finish();
rollback;
