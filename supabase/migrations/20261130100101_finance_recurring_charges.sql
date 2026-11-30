-- Finance, recurring charges (Ibé, 17/11/2026: « Y'a le moyen d'entrer des
-- charges répétitives ? Qui viennent chaque mois par exemple. Et qui du coup
-- apparaissent dans le planning »; .tickets/2026-11-30-charges-recurrentes).
--
-- A recurring charge is a model: each of its due days becomes a real spend
-- (a budget line) on that day, created by the database (every night by
-- pg_cron, and at once when the Finance saves a charge whose due day has
-- come). The days still to come are forecast by code (lib/finance/
-- recurring.ts), never stored. Only on a cost center or « hors budget »: the
-- spends the Finance writes. Changing a charge changes the days not created
-- yet, never the spends already born; stopping it = its last day today, it
-- stays readable (no delete). No due day before the charge was entered is
-- ever created (already in the accounts).

-- 1. The charges ------------------------------------------------------------------------------
create table public.finance_recurring_charges (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  label text not null,
  -- HT, as every spend; its VAT when given.
  amount_cents bigint not null,
  vat_bp integer,
  cost_center_id uuid,
  off_budget boolean not null default false,
  supplier_contact_id uuid,
  supplier_name text,
  frequency text not null,
  -- The first due day; the k-th is first_on + k × (1, 3 or 12) months, the
  -- day cut to the month's end (31 → 30, 28), always counted from first_on.
  first_on date not null,
  -- The last day a due day may fall on (null: no end).
  ends_on date,
  -- « Prélevée automatiquement »: its spends are born paid, else engaged.
  autopaid boolean not null default false,
  -- No due day before it is created: the day the charge was entered.
  starts_generating_on date not null default (now() at time zone 'Europe/Paris')::date,
  -- The last due day already handed to a spend (written by
  -- finance_generate_recurring only): a spend deleted is never born again.
  last_generated_on date,
  created_by uuid references public.people (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint finance_recurring_charges_id_org_key unique (id, organization_id),
  constraint finance_recurring_charges_label_check
    check (btrim(label) <> '' and char_length(label) <= 200),
  constraint finance_recurring_charges_amount_check
    check (amount_cents > 0 and amount_cents <= 100000000000),
  constraint finance_recurring_charges_vat_check
    check (vat_bp is null or vat_bp between 0 and 10000),
  -- One envelope, or « hors budget » (none at all), as a budget line.
  constraint finance_recurring_charges_one_owner
    check (num_nonnulls(cost_center_id) = case when off_budget then 0 else 1 end),
  constraint finance_recurring_charges_supplier_name_check
    check (supplier_name is null or (btrim(supplier_name) <> '' and char_length(supplier_name) <= 200)),
  constraint finance_recurring_charges_frequency_check
    check (frequency in ('monthly', 'quarterly', 'yearly')),
  constraint finance_recurring_charges_cost_center_same_org
    foreign key (cost_center_id, organization_id)
    references public.finance_cost_centers (id, organization_id),
  constraint finance_recurring_charges_supplier_same_org
    foreign key (supplier_contact_id, organization_id)
    references public.network_contacts (id, organization_id) on delete set null (supplier_contact_id)
);
create index finance_recurring_charges_org_idx
  on public.finance_recurring_charges (organization_id, created_at);

create trigger a_set_created_by before insert on public.finance_recurring_charges
  for each row execute function public.set_created_by();
create trigger a_set_updated_at before update on public.finance_recurring_charges
  for each row execute function public.set_updated_at();
create trigger z_log after insert or update or delete on public.finance_recurring_charges
  for each row execute function public.log_finance_event();

alter table public.finance_recurring_charges enable row level security;
alter table public.finance_recurring_charges force row level security;
revoke all on public.finance_recurring_charges from anon, authenticated;
grant select on public.finance_recurring_charges to authenticated;
-- starts_generating_on and last_generated_on are the database's own.
grant insert (organization_id, label, amount_cents, vat_bp, cost_center_id, off_budget,
              supplier_contact_id, supplier_name, frequency, first_on, ends_on, autopaid)
  on public.finance_recurring_charges to authenticated;
grant update (label, amount_cents, vat_bp, cost_center_id, off_budget, supplier_contact_id,
              supplier_name, frequency, first_on, ends_on, autopaid)
  on public.finance_recurring_charges to authenticated;
create policy finance_recurring_charges_select on public.finance_recurring_charges
  for select to authenticated
  using (public.has_permission(organization_id, 'read_finance'));
create policy finance_recurring_charges_insert on public.finance_recurring_charges
  for insert to authenticated
  with check (public.has_permission(organization_id, 'manage_finance'));
create policy finance_recurring_charges_update on public.finance_recurring_charges
  for update to authenticated
  using (public.has_permission(organization_id, 'manage_finance'))
  with check (public.has_permission(organization_id, 'manage_finance'));

-- 2. A spend born of a charge -----------------------------------------------------------------
-- Written by finance_generate_recurring only (no grant to authenticated):
-- the spend says « Récurrente » and leads to its charge; one spend per due day.
alter table public.budget_lines
  add column recurring_charge_id uuid,
  add column recurring_on date,
  add constraint budget_lines_recurring_same_org
    foreign key (recurring_charge_id, organization_id)
    references public.finance_recurring_charges (id, organization_id)
    on delete set null (recurring_charge_id),
  add constraint budget_lines_recurring_key unique (recurring_charge_id, recurring_on);

-- 3. The due days, as spends ------------------------------------------------------------------
-- Every due day come (Paris), on or after the charge's entry and its first
-- day, up to its end, after the last one already handed: a spend, paid when
-- the charge is debited automatically, else engaged, on that day. Called by
-- the Finance for one charge (right after saving it), or by pg_cron for all.
-- Returns the number of spends created.
create or replace function public.finance_generate_recurring(p_charge_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Paris')::date;
  v_org uuid;
  v_charge public.finance_recurring_charges;
  v_step integer;
  v_from date;
  v_until date;
  v_last date;
  v_created integer;
  v_total integer := 0;
begin
  -- A person (or a session that claims to be one): one charge, theirs to write.
  if auth.uid() is not null or coalesce(auth.role(), '') in ('anon', 'authenticated') then
    if p_charge_id is null then
      raise exception 'recurring_charge_required' using errcode = 'P0001';
    end if;
    select c.organization_id into v_org
      from public.finance_recurring_charges c where c.id = p_charge_id;
    if v_org is null or not public.has_permission(v_org, 'manage_finance') then
      raise exception 'permission denied' using errcode = '42501';
    end if;
  end if;

  for v_charge in
    select c.* from public.finance_recurring_charges c
     where (p_charge_id is null or c.id = p_charge_id)
       and c.first_on <= v_today
     order by c.id
       for update
  loop
    v_step := case v_charge.frequency when 'monthly' then 1 when 'quarterly' then 3 else 12 end;
    v_from := greatest(v_charge.first_on, v_charge.starts_generating_on,
                       coalesce(v_charge.last_generated_on + 1, v_charge.first_on));
    v_until := least(v_today, coalesce(v_charge.ends_on, v_today));
    continue when v_from > v_until;

    with due as (
      select (v_charge.first_on + make_interval(months => k * v_step))::date as day
        from generate_series(
               0,
               ((extract(year from v_until) - extract(year from v_charge.first_on)) * 12
                + extract(month from v_until) - extract(month from v_charge.first_on))::integer
               / v_step) as k
    ),
    days as (
      select d.day from due d where d.day between v_from and v_until
    ),
    born as (
      insert into public.budget_lines (organization_id, cost_center_id, off_budget, label,
                                       amount_cents, vat_bp, supplier_contact_id, supplier_name,
                                       status, spent_on, due_on, recurring_charge_id, recurring_on)
      select v_charge.organization_id, v_charge.cost_center_id, v_charge.off_budget,
             v_charge.label, v_charge.amount_cents, v_charge.vat_bp,
             v_charge.supplier_contact_id,
             case when v_charge.supplier_contact_id is null then v_charge.supplier_name end,
             case when v_charge.autopaid then 'paid' else 'committed' end,
             d.day, d.day, v_charge.id, d.day
        from days d
      on conflict (recurring_charge_id, recurring_on) do nothing
      returning 1
    )
    select (select count(*) from born)::integer, (select max(day) from days)
      into v_created, v_last;

    v_total := v_total + v_created;
    if v_last is not null then
      update public.finance_recurring_charges
         set last_generated_on = v_last
       where id = v_charge.id;
    end if;
  end loop;
  return v_total;
end;
$$;
revoke execute on function public.finance_generate_recurring(uuid) from public, anon;
grant execute on function public.finance_generate_recurring(uuid) to authenticated;

-- Every night, after midnight in Paris (the job is replaced when run again).
create extension if not exists pg_cron;
select cron.schedule('finance-recurring', '10 3 * * *', 'select public.finance_generate_recurring()');

-- 4. Every spend, with the charge it was born of ---------------------------------------------
-- 20261113700101_finance_alerts.sql's finance_spends(), plus recurring_charge_id.
drop function public.finance_spends();
create function public.finance_spends()
returns table (
  line_id uuid,
  label text,
  amount_cents bigint,
  forecast_cents bigint,
  vat_bp integer,
  family text,
  family_detail text,
  subpost text,
  status text,
  spent_on date,
  due_on date,
  project_id uuid,
  artist_id uuid,
  cost_center_id uuid,
  off_budget boolean,
  supplier_contact_id uuid,
  supplier_name text,
  rebillable boolean,
  rebill_income_id uuid,
  validator_person_id uuid,
  proof_path text,
  proof_name text,
  note text,
  has_proof boolean,
  refused boolean,
  created_at timestamptz,
  matched_cents bigint,
  recurring_charge_id uuid
)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.label, l.amount_cents, coalesce(l.forecast_cents, l.amount_cents), l.vat_bp,
         l.family, l.family_detail, l.subpost, l.status,
         l.spent_on, coalesce(i.due_on, l.due_on), l.project_id, l.artist_id, l.cost_center_id,
         l.off_budget, l.supplier_contact_id,
         coalesce(sc.name, l.supplier_name, c.name), l.rebillable,
         (select fi.id from public.finance_incomes fi
           where fi.source_line_id = l.id and fi.cancelled_at is null
           order by fi.created_at limit 1),
         l.validator_person_id, l.proof_path, l.proof_name, l.note,
         (l.attachment_file_id is not null or l.artist_attachment_file_id is not null
          or l.proof_path is not null or i.file_path is not null),
         l.refused_at is not null, l.created_at,
         (select coalesce(sum(m.amount_cents), 0) from public.finance_spend_matches m
           where m.line_id = l.id)::bigint,
         l.recurring_charge_id
    from public.budget_lines l
    left join public.project_invoices i on i.id = l.invoice_id
    left join public.network_contacts c on c.id = i.contact_id
    left join public.network_contacts sc on sc.id = l.supplier_contact_id
   where l.organization_id = public.auth_organization_id()
     and public.has_permission(l.organization_id, 'read_finance')
   order by coalesce(i.due_on, l.due_on, l.spent_on) desc, l.created_at desc
   limit 2000;
$$;
revoke execute on function public.finance_spends() from public, anon;
grant execute on function public.finance_spends() to authenticated;
