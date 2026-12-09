-- « Tout dans un budget » (20261202160101_file_off_budget_spend.sql): an
-- off-budget spend is filed into an open « autre budget » by the Finance
-- only, never moved back nor filed by someone else. Run with `supabase test db`.
begin;
select plan(5);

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
insert into ids select r.name, pg_temp.new_user('fo-' || r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('manager'), ('finance')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('manager', 'project_manager'), ('finance', 'business')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;

select pg_temp.act_as(pg_temp.id_of('finance'));
insert into public.finance_cost_centers (organization_id, name, budget_cents)
values (pg_temp.id_of('org'), 'Structure ' || (select v from vars where k = 'tag'), 1000000);
insert into ids select 'center', id from public.finance_cost_centers
 where name = 'Structure ' || (select v from vars where k = 'tag');
insert into public.budget_lines (organization_id, off_budget, label, amount_cents, status, spent_on)
values (pg_temp.id_of('org'), true, 'Loyer ' || (select v from vars where k = 'tag'), 120000, 'paid',
        '2026-12-01');
insert into ids select 'line', id from public.budget_lines
 where label = 'Loyer ' || (select v from vars where k = 'tag');

select throws_ok($$ update public.budget_lines set off_budget = false, cost_center_id = pg_temp.id_of('center')
                    where id = pg_temp.id_of('line') $$,
  '42501', null, 'the envelope of a line is never updated directly');

reset role;
select pg_temp.act_as(pg_temp.id_of('manager'));
select throws_ok($$ select public.file_off_budget_line(pg_temp.id_of('line'), pg_temp.id_of('center')) $$,
  '42501', null, 'only the Finance files an off-budget spend');

reset role;
select pg_temp.act_as(pg_temp.id_of('finance'));
select lives_ok($$ select public.file_off_budget_line(pg_temp.id_of('line'), pg_temp.id_of('center')) $$,
  'the Finance files it into an autre budget');
select is((select cost_center_id from public.budget_lines where id = pg_temp.id_of('line')),
          pg_temp.id_of('center'), 'the spend is now in that budget');
select throws_ok($$ select public.file_off_budget_line(pg_temp.id_of('line'), pg_temp.id_of('center')) $$,
  '42501', null, 'a spend already in a budget is not moved by this function');

select * from finish();
rollback;
