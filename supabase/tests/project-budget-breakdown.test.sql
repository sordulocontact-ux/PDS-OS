-- « Découper le budget » (supabase/migrations/20270101220101_project_budget_breakdown.sql).
-- Run with `supabase test db`.
begin;
select plan(20);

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
insert into ids select r.name, pg_temp.new_user('bbd-' || r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('other')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id where name in ('owner', 'director');
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.state_of() returns text language sql as $$
  select status from public.project_budget_breakdowns where project_id = pg_temp.id_of('project') $$;
grant execute on function pg_temp.state_of() to authenticated;

select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'project', public.create_project(pg_temp.id_of('org'),
  'BBD ' || (select v from vars where k = 'tag'), 'content');
insert into ids select 'a1', public.transmit_project(pg_temp.id_of('project'), pg_temp.id_of('owner_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a1'), 'accepted');

-- The owner cuts.
select throws_ok($$ select public.submit_budget_breakdown(pg_temp.id_of('project')) $$,
  'P0001', 'breakdown_empty', 'nothing to send before a line');
select lives_ok($$ insert into public.finance_budget_parts
  (organization_id, target_kind, target_id, name, amount_cents)
  values (pg_temp.id_of('org'), 'project', pg_temp.id_of('project'), 'Location', 0) $$,
  'the owner adds a category');
insert into ids select 'part', id from public.finance_budget_parts where target_id = pg_temp.id_of('project');
insert into public.budget_lines (organization_id, project_id, label, amount_cents, vat_bp, status)
values (pg_temp.id_of('org'), pg_temp.id_of('project'), 'Studio', 30000, 2000, 'planned');
insert into ids select 'line', id from public.budget_lines where project_id = pg_temp.id_of('project');
select is(public.assign_budget_part(array[pg_temp.id_of('line')], pg_temp.id_of('part')), 1, 'and files a line in it');
select is((select part_id from public.budget_lines where id = pg_temp.id_of('line')), pg_temp.id_of('part'),
  'the line says its category');
select throws_ok($$ insert into public.finance_budget_parts
  (organization_id, target_kind, target_id, name, amount_cents)
  values (pg_temp.id_of('org'), 'artist', gen_random_uuid(), 'X', 0) $$, NULL, NULL,
  'but cuts nothing other than a project');

-- Another manager.
reset role;
select pg_temp.act_as(pg_temp.id_of('other'));
select is((select count(*) from public.finance_budget_parts where target_id = pg_temp.id_of('project')), 0::bigint,
  'another manager reads no category');
select throws_ok($$ insert into public.finance_budget_parts
  (organization_id, target_kind, target_id, name, amount_cents)
  values (pg_temp.id_of('org'), 'project', pg_temp.id_of('project'), 'Y', 0) $$, '42501', NULL,
  'nor writes one');
select throws_ok($$ select public.submit_budget_breakdown(pg_temp.id_of('project')) $$, '42501', NULL,
  'nor sends the breakdown');

-- Sent, taken back, sent.
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.submit_budget_breakdown(pg_temp.id_of('project'));
select is(pg_temp.state_of(), 'submitted', 'sent');
select throws_ok($$ select public.decide_budget_breakdown(pg_temp.id_of('project'), true, null, 36000) $$,
  '42501', NULL, 'the owner does not validate');
select throws_ok($$ update public.project_budget_breakdowns set status = 'approved' $$, '42501', NULL,
  'nobody writes its state directly');
select public.withdraw_budget_breakdown(pg_temp.id_of('project'));
select is(pg_temp.state_of(), 'draft', 'taken back');
select public.submit_budget_breakdown(pg_temp.id_of('project'));

-- The direction.
reset role;
select is((select count(*) from public.notifications where kind = 'budget_breakdown_submitted'
            and project_id = pg_temp.id_of('project')
            and recipient_person_id = pg_temp.id_of('director_person')), 1::bigint,
  'the direction is notified once: the request taken back is gone');
select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.decide_budget_breakdown(pg_temp.id_of('project'), false, ' ', 36000) $$,
  'P0001', 'reason_required', 'a change is asked with its reason');
select throws_ok($$ select public.decide_budget_breakdown(pg_temp.id_of('project'), true, null, 30000) $$,
  'P0001', 'breakdown_changed', 'a total that is not the one read is not validated');
select public.decide_budget_breakdown(pg_temp.id_of('project'), false, 'Du catering', 36000);
select is((select status || ':' || reason from public.project_budget_breakdowns
            where project_id = pg_temp.id_of('project')), 'changes:Du catering', 'a change is asked');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.submit_budget_breakdown(pg_temp.id_of('project'));
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select public.decide_budget_breakdown(pg_temp.id_of('project'), true, null, 36000);
select is(pg_temp.state_of(), 'approved', 'validated');
select is((select approved_lines -> 0 ->> 'cents' from public.project_budget_breakdowns
            where project_id = pg_temp.id_of('project')), '36000', 'what was validated is kept, incl. tax');
reset role;
select is((select count(*) from public.notifications where project_id = pg_temp.id_of('project')
            and recipient_person_id = pg_temp.id_of('owner_person')
            and kind in ('budget_breakdown_approved', 'budget_breakdown_changes')), 2::bigint,
  'the owner gets both answers');

-- Gone with its project.
select public.delete_project_row(pg_temp.id_of('project'));
select is((select count(*) from public.project_budget_breakdowns where project_id = pg_temp.id_of('project')), 0::bigint,
  'deleted with its project');

select * from finish();
rollback;
