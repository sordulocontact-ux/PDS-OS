-- Finance, recurring charges (supabase/migrations/20261130100101_finance_recurring_charges.sql):
-- the Finance reads (read_finance) and writes (manage_finance) its charges,
-- never deletes them; each due day come becomes one spend, once, paid when
-- debited automatically, else engaged; the day is cut to the month's end;
-- nothing before the charge was entered, nothing after its end; a spend
-- deleted is not born again; a person generates one charge of theirs only.
-- Run with `supabase test db`.
begin;
select plan(25);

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
insert into ids select r.name, pg_temp.new_user('fr-' || r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('thibault'), ('manager')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('thibault', 'business'), ('manager', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag(p text) returns text language sql as $$
  select p || ' ' || (select v from vars where k = 'tag') $$;
grant execute on function pg_temp.tag(text) to authenticated;
create function pg_temp.lines_of(p text) returns setof public.budget_lines language sql as $$
  select l.* from public.budget_lines l
    join public.finance_recurring_charges c on c.id = l.recurring_charge_id
   where c.label = pg_temp.tag(p) $$;
grant execute on function pg_temp.lines_of(text) to authenticated;

insert into public.finance_cost_centers (organization_id, name)
values (pg_temp.id_of('org'), pg_temp.tag('Structure'));
insert into ids select 'structure', id from public.finance_cost_centers where name = pg_temp.tag('Structure');

-- Writing a charge ---------------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('thibault'));
select lives_ok($$ insert into public.finance_recurring_charges
                     (organization_id, label, amount_cents, vat_bp, cost_center_id, frequency, first_on, ends_on)
                   values (pg_temp.id_of('org'), pg_temp.tag('Loyer'), 100000, 2000, pg_temp.id_of('structure'),
                           'monthly', '2026-01-31', '2026-06-30') $$,
  'the Finance enters a charge on a cost center');
select lives_ok($$ insert into public.finance_recurring_charges
                     (organization_id, label, amount_cents, off_budget, frequency, first_on, ends_on, autopaid,
                      supplier_name)
                   values (pg_temp.id_of('org'), pg_temp.tag('Logiciel'), 5000, true, 'monthly',
                           '2026-01-15', '2026-06-30', true, 'Éditeur') $$,
  'and one « hors budget », debited automatically');
select lives_ok($$ insert into public.finance_recurring_charges
                     (organization_id, label, amount_cents, off_budget, frequency, first_on, ends_on)
                   values (pg_temp.id_of('org'), pg_temp.tag('Assurance'), 30000, true, 'quarterly',
                           '2026-01-10', '2026-12-31') $$,
  'and a quarterly one');
select lives_ok($$ insert into public.finance_recurring_charges
                     (organization_id, label, amount_cents, off_budget, frequency, first_on)
                   values (pg_temp.id_of('org'), pg_temp.tag('Domaine'), 2000, true, 'yearly',
                           (now() at time zone 'Europe/Paris')::date) $$,
  'and a yearly one starting today');
select throws_ok($$ insert into public.finance_recurring_charges
                      (organization_id, label, amount_cents, off_budget, cost_center_id, frequency, first_on)
                    values (pg_temp.id_of('org'), 'X', 100, true, pg_temp.id_of('structure'), 'monthly',
                            '2026-01-01') $$,
  '23514', null, 'a charge has one envelope, or is « hors budget »');
select throws_ok($$ insert into public.finance_recurring_charges
                      (organization_id, label, amount_cents, off_budget, frequency, first_on)
                    values (pg_temp.id_of('org'), 'X', 100, true, 'weekly', '2026-01-01') $$,
  '23514', null, 'monthly, quarterly or yearly');
select throws_ok($$ insert into public.finance_recurring_charges
                      (organization_id, label, amount_cents, off_budget, frequency, first_on, starts_generating_on)
                    values (pg_temp.id_of('org'), 'X', 100, true, 'monthly', '2026-01-01', '2020-01-01') $$,
  '42501', null, 'the day it counts from is the database''s');
select throws_ok($$ delete from public.finance_recurring_charges where label = pg_temp.tag('Loyer') $$,
  '42501', null, 'a charge is stopped, never deleted');
select throws_ok($$ update public.budget_lines set recurring_charge_id = null where off_budget $$,
  '42501', null, 'the link of a spend to its charge is the database''s');

-- The day it was entered, read as the past: as if entered on 1 January (and,
-- for « Logiciel », on 1 April: nothing before).
-- pg_cron: no session, no person.
reset role;
select set_config('request.jwt.claims', '', true);
update public.finance_recurring_charges set starts_generating_on = '2026-01-01'
 where label in (pg_temp.tag('Loyer'), pg_temp.tag('Assurance'));
update public.finance_recurring_charges set starts_generating_on = '2026-04-01'
 where label = pg_temp.tag('Logiciel');
insert into ids select 'loyer', id from public.finance_recurring_charges where label = pg_temp.tag('Loyer');

-- A person generates one charge of theirs -----------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('thibault'));
select throws_ok($$ select public.finance_generate_recurring() $$,
  'P0001', 'recurring_charge_required', 'a person generates one charge at a time');
select is(public.finance_generate_recurring(
            (select id from public.finance_recurring_charges where label = pg_temp.tag('Domaine'))), 1,
  'a charge due today is born at once when saved');
select is((select status || ' ' || (spent_on = (now() at time zone 'Europe/Paris')::date)::text
             from pg_temp.lines_of('Domaine')), 'committed true',
  'engaged, on its day');
select pg_temp.act_as(pg_temp.id_of('manager'));
select throws_ok($$ select public.finance_generate_recurring(pg_temp.id_of('loyer')) $$,
  '42501', null, 'not without manage_finance');

-- pg_cron, every charge -----------------------------------------------------------------------
-- pg_cron: no session, no person.
reset role;
select set_config('request.jwt.claims', '', true);
select public.finance_generate_recurring();
select is((select array_agg(recurring_on order by recurring_on) from pg_temp.lines_of('Loyer')),
  array['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31', '2026-06-30']::date[],
  'each month from its first day, cut to the month''s end, up to its end');
select is((select array_agg(distinct status || ':' || cost_center_id::text || ':' || amount_cents || ':' || vat_bp
                            || ':' || (spent_on = recurring_on and due_on = recurring_on)::text)
             from pg_temp.lines_of('Loyer')),
  array['committed:' || pg_temp.id_of('structure') || ':100000:2000:true'],
  'engaged on its envelope, HT with its VAT, on its day');
select is((select array_agg(recurring_on order by recurring_on) from pg_temp.lines_of('Logiciel')),
  array['2026-04-15', '2026-05-15', '2026-06-15']::date[],
  'nothing before the charge was entered');
select is((select array_agg(distinct status || ':' || off_budget::text || ':' || supplier_name)
             from pg_temp.lines_of('Logiciel')),
  array['paid:true:Éditeur'], 'debited automatically: born paid');
select is((select array_agg(recurring_on order by recurring_on) from pg_temp.lines_of('Assurance')),
  array['2026-01-10', '2026-04-10', '2026-07-10', '2026-10-10']::date[],
  'every three months');
select is((select last_generated_on from public.finance_recurring_charges where label = pg_temp.tag('Loyer')),
  '2026-06-30'::date, 'the last day handed is kept');
select is(public.finance_generate_recurring(), 0, 'run again, nothing is doubled');
delete from public.budget_lines where id = (select id from pg_temp.lines_of('Loyer') where recurring_on = '2026-06-30');
select public.finance_generate_recurring();
select is((select count(*)::int from pg_temp.lines_of('Loyer')), 5, 'a spend deleted is not born again');

-- Reading ------------------------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('thibault'));
select is((select count(*)::int from public.finance_spends()
            where recurring_charge_id = (select id from public.finance_recurring_charges
                                          where label = pg_temp.tag('Loyer'))), 5,
  'a spend says which charge it was born of');
select pg_temp.act_as(pg_temp.id_of('manager'));
select is((select count(*)::int from public.finance_recurring_charges), 0,
  'a project manager reads no charge');
select throws_ok($$ insert into public.finance_recurring_charges
                      (organization_id, label, amount_cents, off_budget, frequency, first_on)
                    values (pg_temp.id_of('org'), 'X', 100, true, 'monthly', '2026-01-01') $$,
  '42501', null, 'nor enters one');
update public.finance_recurring_charges set amount_cents = 1 where label = pg_temp.tag('Loyer');
-- pg_cron: no session, no person.
reset role;
select set_config('request.jwt.claims', '', true);
select is((select amount_cents from public.finance_recurring_charges where label = pg_temp.tag('Loyer')),
  100000::bigint, 'nor changes one');

select * from finish();
rollback;
