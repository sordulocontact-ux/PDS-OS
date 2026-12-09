-- « Tout doit rentrer dans des budgets » (Ibé, réunion du 30/11/2026): a new
-- spend never goes « hors budget » any more (lib/budget/actions.ts), and the
-- ones already there are filed into an « autre budget » by the Finance. The
-- owner columns of budget_lines are not updatable by `authenticated` (a line
-- keeps its envelope): this function is the one way to file an off-budget
-- line, checked here (manage_finance, same organization, open budget).

create or replace function public.file_off_budget_line(p_line uuid, p_cost_center uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
begin
  select l.organization_id into v_org
    from public.budget_lines l
   where l.id = p_line and l.off_budget;
  if v_org is null or not public.has_permission(v_org, 'manage_finance') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.finance_cost_centers c
     where c.id = p_cost_center and c.organization_id = v_org and c.archived_at is null
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.budget_lines
     set off_budget = false, cost_center_id = p_cost_center
   where id = p_line;
end;
$$;
revoke execute on function public.file_off_budget_line(uuid, uuid) from public, anon;
grant execute on function public.file_off_budget_line(uuid, uuid) to authenticated;
