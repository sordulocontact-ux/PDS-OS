-- PDS Mic audit (01/01/2027, P15): the creative direction chosen when the
-- project is created is the Conception's responsible créatif from the
-- start when she is the only one, and may open it herself once the
-- Strategy is validated. The project's owner keeps every other gesture.

create or replace function public.start_design(p_project_id uuid)
returns void
language plpgsql security definer set search_path to ''
as $function$
declare
  v_org uuid;
  v_stage public.project_stages%rowtype;
  v_me uuid := public.auth_person_id();
  v_assigned uuid;
  v_sole uuid;
  v_added_by uuid;
begin
  select a.person_id into v_assigned from public.design_assignments a
   where a.project_id = p_project_id and a.scope = 'direction' and a.ended_at is null;
  if v_assigned is null then
    select (array_agg(c.person_id))[1], (array_agg(c.added_by))[1]
      into v_sole, v_added_by
      from public.project_creatives c
     where c.project_id = p_project_id
    having count(*) = 1;
  end if;
  select organization_id into v_org from public.projects where id = p_project_id;
  if not public.is_project_owner(p_project_id)
     and not coalesce(public.is_active_member(v_org) and v_me = coalesce(v_assigned, v_sole), false) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.project_stages s
    join public.stage_definitions d on d.id = s.stage_definition_id
    where s.project_id = p_project_id and d.key = 'launch_strategy'
      and s.state = 'validated') then
    raise exception 'previous_stage_not_validated';
  end if;
  select s.* into v_stage from public.project_stages s
    join public.stage_definitions d on d.id = s.stage_definition_id
   where s.project_id = p_project_id and d.key = 'design'
   for update of s;
  if not found then
    raise exception 'stage_not_found';
  end if;
  if v_stage.state = 'not_started' then
    update public.project_stages
       set state = 'in_progress', state_changed_at = now(),
           state_changed_by = v_me
     where id = v_stage.id;
  end if;
  insert into public.design_workspaces (project_id, organization_id, started_at, started_by,
                                        creative_writes_sheets)
  values (p_project_id, v_org, now(), v_me, v_sole is not null)
  on conflict (project_id) do nothing;
  if v_sole is not null then
    insert into public.design_assignments
      (organization_id, project_id, scope, sheet_id, person_id, assigned_by)
    values (v_org, p_project_id, 'direction', null, v_sole, v_added_by);
  end if;
  perform public.design_default_validators(p_project_id, 'direction', null);
end;
$function$;

-- The exchange is created by the owner alone (calls RLS): the responsible
-- créatif starts directly.
create or replace function public.choose_design_start(p_project_id uuid, p_path text)
returns void
language plpgsql security definer set search_path to ''
as $function$
begin
  if p_path is not null and p_path not in ('direct', 'call') then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  if p_path = 'call' and not public.is_project_owner(p_project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  perform public.start_design(p_project_id);
  if p_path is null and exists (select 1 from public.design_calls c
                                 where c.project_id = p_project_id) then
    raise exception 'call_already_created' using errcode = '23514';
  end if;
  update public.design_workspaces
     set start_path = p_path,
         start_path_by = case when p_path is null then null else public.auth_person_id() end,
         start_path_at = case when p_path is null then null else now() end
   where project_id = p_project_id;
end;
$function$;
