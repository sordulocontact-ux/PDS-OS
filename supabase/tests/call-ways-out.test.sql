-- A call always has a way on (…20261206140101_call_ways_out): « Continuer sans
-- le compte rendu », « Passer » the summary, « Pas une tâche » — by the call's
-- owner only, and only when there is no report to wait for; the objective of
-- the call form stays short.
-- Run with `supabase test db`.
begin;
select plan(13);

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
  ('director', pg_temp.new_user('cwo-director-' || (select v from vars where k = 'tag') || '@pds.test')),
  ('owner', pg_temp.new_user('cwo-owner-' || (select v from vars where k = 'tag') || '@pds.test'));
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id where name in ('director', 'owner');
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;

select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'project', public.create_project(pg_temp.id_of('org'),
  'CWO ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.id_of('project'),
  pg_temp.id_of('owner_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');
reset role;

with c as (
  insert into public.calls (organization_id, project_id, title, occurred_at, ends_at)
  values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'Passé', now() - interval '2 hours', now() - interval '1 hour')
  returning id)
insert into ids select 'past', id from c;
with c as (
  insert into public.calls (organization_id, project_id, title, occurred_at, ends_at)
  values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'À venir', now() + interval '1 day', now() + interval '1 day 1 hour')
  returning id)
insert into ids select 'future', id from c;
with c as (
  insert into public.calls (organization_id, project_id, title, occurred_at, status, audio_path)
  values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'Traité', now() - interval '3 hours', 'ready', 'x/y.webm')
  returning id)
insert into ids select 'held', id from c;
with t as (
  insert into public.transcripts (organization_id, call_id, text, provider, model)
  values (pg_temp.id_of('org'), pg_temp.id_of('held'), 'Bonjour', 'test', 'test') returning id)
insert into ids select 'transcript', id from t;
with r as (
  insert into public.call_reports (organization_id, call_id, transcript_id, summary, provider, model)
  values (pg_temp.id_of('org'), pg_temp.id_of('held'), pg_temp.id_of('transcript'), 'Résumé', 'test', 'test')
  returning id)
insert into ids select 'report', id from r;
with i as (
  insert into public.report_items (organization_id, report_id, kind, position, what, quote, located)
  values (pg_temp.id_of('org'), pg_temp.id_of('report'), 'next_action', 1, 'On en reparle', 'on en reparle', 'found')
  returning id)
insert into ids select 'action', id from i;

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.skip_call_report(pg_temp.id_of('past')) $$,
                 '42501', null, 'only the call''s owner goes on without a report');
select throws_ok($$ select public.set_call_action_dismissed(pg_temp.id_of('action'), true) $$,
                 '42501', null, 'only the call''s owner says « Pas une tâche »');
reset role;

select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.skip_call_report(pg_temp.id_of('future')) $$,
                 '23514', null, 'a call still to come waits for its recording');
select throws_ok($$ select public.skip_call_report(pg_temp.id_of('held')) $$,
                 '23514', null, 'a call with its report has nothing to skip');
select lives_ok($$ select public.skip_call_report(pg_temp.id_of('past')) $$,
                'a call over and never recorded goes on without a report');
select lives_ok($$ select public.skip_call_summary(pg_temp.id_of('held')) $$,
                'the owner skips the summary');
select lives_ok($$ select public.set_call_action_dismissed(pg_temp.id_of('action'), true) $$,
                'the owner says a point is not a task');
select throws_ok($$ insert into public.call_action_dismissals (report_item_id, organization_id, call_id)
                    values (pg_temp.id_of('action'), pg_temp.id_of('org'), pg_temp.id_of('held')) $$,
                 '42501', null, 'never written directly');
reset role;

select isnt((select report_skipped_at from public.calls where id = pg_temp.id_of('past')), null,
            'the skip is dated');
select isnt((select summary_skipped_at from public.calls where id = pg_temp.id_of('held')), null,
            'the summary skip is dated');

select pg_temp.act_as(pg_temp.id_of('owner'));
select public.set_call_action_dismissed(pg_temp.id_of('action'), false);
reset role;
select is((select count(*)::int from public.call_action_dismissals where call_id = pg_temp.id_of('held')), 0,
          '« Pas une tâche » is lifted again');

-- The objective of the call form (…20261206140201_call_objective).
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ insert into public.calls (organization_id, project_id, title, objective)
                   values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'Avec objectif', 'Caler le devis') $$,
                'the owner writes the objective of a new call');
select throws_ok($$ insert into public.calls (organization_id, project_id, title, objective)
                    values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'Trop long', repeat('x', 1001)) $$,
                 '23514', null, 'an objective stays short');
reset role;

select * from finish();
rollback;
