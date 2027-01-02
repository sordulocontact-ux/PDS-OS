-- « Découper le budget » (Ibé, 21/12/2026, docs/reunions/2026-12-21-ibe.md, D1): the project's
-- owner cuts the budget into categories and lines, sends it to the direction, which validates it
-- or asks for a change.
--
-- No second budget: a category is a part of the project's budget (finance_budget_parts), a line is
-- one of its spends (budget_lines), « prévue » until it is committed, then paid. What is new:
--   1. the owner writes the parts of the projects they own (only the Finance did);
--   2. where the breakdown stands (draft, submitted, changes, approved), written by functions only,
--      with what was approved, so what changed since is said.

-- 1. The owner writes the categories of their project -------------------------------------------
create policy finance_budget_parts_insert_owner on public.finance_budget_parts
  for insert to authenticated
  with check (target_kind = 'project' and public.is_project_owner(target_id));
create policy finance_budget_parts_update_owner on public.finance_budget_parts
  for update to authenticated
  using (target_kind = 'project' and public.is_project_owner(target_id))
  with check (target_kind = 'project' and public.is_project_owner(target_id));
create policy finance_budget_parts_delete_owner on public.finance_budget_parts
  for delete to authenticated
  using (target_kind = 'project' and public.is_project_owner(target_id));

-- The direction reads them with the rest of the project's budget.
drop policy finance_budget_parts_select on public.finance_budget_parts;
create policy finance_budget_parts_select on public.finance_budget_parts
  for select to authenticated
  using (public.has_permission(organization_id, 'read_finance')
         or (target_kind = 'project' and public.can_read_project_budget(target_id)));

-- 2. Where the breakdown stands -----------------------------------------------------------------
create table public.project_budget_breakdowns (
  project_id uuid primary key,
  organization_id uuid not null,
  status text not null default 'draft',
  submitted_by uuid references public.people (id),
  submitted_at timestamptz,
  decided_by uuid references public.people (id),
  decided_at timestamptz,
  -- What the direction asks to change.
  reason text,
  -- The last version validated: [{ id, label, cents }], incl. tax.
  approved_lines jsonb,
  constraint project_budget_breakdowns_project_same_org
    foreign key (project_id, organization_id)
    references public.projects (id, organization_id) on delete cascade,
  constraint project_budget_breakdowns_status_check
    check (status in ('draft', 'submitted', 'changes', 'approved')),
  constraint project_budget_breakdowns_reason_check
    check (reason is null or (btrim(reason) <> '' and char_length(reason) <= 2000))
);
create index project_budget_breakdowns_submitted_idx
  on public.project_budget_breakdowns (organization_id) where status = 'submitted';

alter table public.project_budget_breakdowns enable row level security;
alter table public.project_budget_breakdowns force row level security;
revoke all on public.project_budget_breakdowns from anon, authenticated;
grant select on public.project_budget_breakdowns to authenticated;
create policy project_budget_breakdowns_select on public.project_budget_breakdowns
  for select to authenticated
  using (public.can_read_project_budget(project_id)
         or public.has_permission(organization_id, 'read_finance'));

-- Open pages follow it (ProjectLive); deleted with its project (cascade).
select public.attach_project_live();

select public.add_notification_kinds(array['budget_breakdown_submitted',
  'budget_breakdown_approved', 'budget_breakdown_changes']);

-- The lines of a project's budget as they stand, incl. tax.
create function public.project_budget_snapshot(p_project_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', l.id, 'label', l.label,
           'cents', public.budget_line_ttc(l.amount_cents, l.vat_bp)) order by l.created_at, l.id),
         '[]'::jsonb)
    from public.budget_lines l where l.project_id = p_project_id;
$$;
revoke execute on function public.project_budget_snapshot(uuid) from public, anon, authenticated;

-- « Envoyer à valider »: the owner, once there is something to read.
create function public.submit_budget_breakdown(p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_me uuid := public.auth_person_id();
begin
  if not public.is_project_owner(p_project_id) or not public.is_project_launched(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select organization_id into v_org from public.projects where id = p_project_id for update;
  if not exists (select 1 from public.budget_lines where project_id = p_project_id) then
    raise exception 'breakdown_empty' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.project_budget_breakdowns
              where project_id = p_project_id and status = 'submitted') then
    raise exception 'breakdown_pending' using errcode = 'P0001';
  end if;
  insert into public.project_budget_breakdowns as b
    (project_id, organization_id, status, submitted_by, submitted_at)
  values (p_project_id, v_org, 'submitted', v_me, now())
  on conflict (project_id) do update
    set status = 'submitted', submitted_by = v_me, submitted_at = now(),
        decided_by = null, decided_at = null, reason = null;
  insert into public.notifications
    (organization_id, recipient_person_id, actor_person_id, kind, project_id)
  select distinct v_org, m.person_id, v_me, 'budget_breakdown_submitted', p_project_id
    from public.memberships m
   where m.organization_id = v_org and m.status = 'approved'
     and 'validate' = any (public.role_permissions(m.role))
     and m.person_id is distinct from v_me;
end;
$$;
revoke execute on function public.submit_budget_breakdown(uuid) from public, anon;
grant execute on function public.submit_budget_breakdown(uuid) to authenticated;

-- « Reprendre »: the owner takes it back before the decision.
create function public.withdraw_budget_breakdown(p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.project_budget_breakdowns
     set status = 'draft', submitted_by = null, submitted_at = null
   where project_id = p_project_id and status = 'submitted';
  if not found then
    raise exception 'breakdown_not_pending' using errcode = 'P0001';
  end if;
  -- Nothing to decide any more.
  delete from public.notifications
   where project_id = p_project_id and kind = 'budget_breakdown_submitted' and read_at is null;
end;
$$;
revoke execute on function public.withdraw_budget_breakdown(uuid) from public, anon;
grant execute on function public.withdraw_budget_breakdown(uuid) to authenticated;

-- « Valider » or « Demander une modification »: the direction, never who sent it. `p_seen_cents`:
-- the total on the decider's screen; refused when a line changed meanwhile, so nobody validates
-- what they have not read.
create function public.decide_budget_breakdown(
  p_project_id uuid, p_approve boolean, p_reason text, p_seen_cents bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  b public.project_budget_breakdowns;
  v_me uuid := public.auth_person_id();
  v_lines jsonb;
  v_total bigint;
begin
  select * into b from public.project_budget_breakdowns where project_id = p_project_id for update;
  if not found or p_approve is null
     or not public.has_permission(b.organization_id, 'validate')
     or not public.can_see_project(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if b.status <> 'submitted' then
    raise exception 'breakdown_not_pending' using errcode = 'P0001';
  end if;
  if b.submitted_by = v_me then
    raise exception 'same_person' using errcode = 'P0001';
  end if;
  if p_approve then
    v_lines := public.project_budget_snapshot(p_project_id);
    select coalesce(sum((l ->> 'cents')::bigint), 0) into v_total
      from jsonb_array_elements(v_lines) l;
    if v_total is distinct from p_seen_cents then
      raise exception 'breakdown_changed' using errcode = 'P0001';
    end if;
    update public.project_budget_breakdowns
       set status = 'approved', decided_by = v_me, decided_at = now(), reason = null,
           approved_lines = v_lines
     where project_id = p_project_id;
  else
    if btrim(coalesce(p_reason, '')) = '' then
      raise exception 'reason_required' using errcode = 'P0001';
    end if;
    update public.project_budget_breakdowns
       set status = 'changes', decided_by = v_me, decided_at = now(),
           reason = left(btrim(p_reason), 2000)
     where project_id = p_project_id;
  end if;
  -- To whoever runs the project now.
  insert into public.notifications
    (organization_id, recipient_person_id, actor_person_id, kind, project_id)
  select b.organization_id, p.owner_person_id, v_me,
         case when p_approve then 'budget_breakdown_approved' else 'budget_breakdown_changes' end,
         p_project_id
    from public.projects p
   where p.id = p_project_id and p.owner_person_id is not null;
end;
$$;
revoke execute on function public.decide_budget_breakdown(uuid, boolean, text, bigint) from public, anon;
grant execute on function public.decide_budget_breakdown(uuid, boolean, text, bigint) to authenticated;
