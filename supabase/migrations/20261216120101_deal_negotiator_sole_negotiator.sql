-- Deals of a PDS MIC to the only member who negotiates (Sacha, 16/12/2026: a PDS MIC created in production did
-- not go to « Bili the kid », the only business member). The rule of 20261212100101 took only the member at the
-- position « business_manager »; the production organization has none, only one at « business » (who negotiates
-- too, role_permissions). Now:
--   1. organization_business_manager: the one approved active business manager; with none, the one approved active
--      member who negotiates (any position holding « negotiate »); none or several: nobody, as before.
--   2. Catch-up: the live deals of a collective with no negotiator (neither signed nor stopped) go to that member,
--      journal « assigned » (automatic), one grouped deals_transmitted per project.
-- No table added.

-- 1 ------------------------------------------------------------------------------------------
create or replace function public.organization_business_manager(p_org uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  with active as (
    select m.person_id, m.role
      from public.memberships m
      join public.accounts a on a.id = m.approved_account_id and a.disabled_at is null
     where m.organization_id = p_org
       and m.status = 'approved'
  ),
  managers as (select person_id from active where role = 'business_manager'),
  negotiators as (select person_id from active where 'negotiate' = any (public.role_permissions(role)))
  select case
    when (select count(*) from managers) = 1 then (select person_id from managers)
    when (select count(*) from managers) = 0 and (select count(*) from negotiators) = 1
      then (select person_id from negotiators)
  end;
$$;
revoke execute on function public.organization_business_manager(uuid) from public, anon, authenticated;
comment on function public.organization_business_manager(uuid) is
  'Who the deals of a collective go to (16/12/2026): the one approved active business manager, else the one approved active member who negotiates; null with none or several.';

-- 2 ------------------------------------------------------------------------------------------
do $$
declare
  v public.deals%rowtype;
  v_to uuid;
begin
  for v in
    select d.*
      from public.deals d
      join public.projects p on p.id = d.project_id
     where p.collective
       and p.archived_at is null
       and d.participation_id is not null
       and d.assignee_person_id is null
       and d.stage not in ('signed', 'abandoned')
     order by d.project_id, d.created_at
     for update of d
  loop
    v_to := public.organization_business_manager(v.organization_id);
    continue when v_to is null;
    update public.deals set assignee_person_id = v_to where id = v.id returning * into v;
    perform public.log_deal_event(v, 'assigned', null, null, null,
      jsonb_build_object('assignee', v_to, 'transmitted', true, 'automatic', true));
    perform public.notify_deals_transmitted(v.organization_id, v_to, v.project_id);
  end loop;
end;
$$;
