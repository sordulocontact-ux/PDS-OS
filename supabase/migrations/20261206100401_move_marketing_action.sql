-- Dater ou déplacer une action sur la planche de la page Marketing après la
-- validation de la Stratégie (decision of Sacha 05/12/2026,
-- .tickets/2026-12-04-audit-parcours/CODER.md): the project's owner moves
-- an action in time without going back through the direction. Adding or
-- removing an action, or changing its budget, still goes through a revision
-- of the Brief de sortie (the Brief stays frozen: strategy_is_editable).
--
-- Only its release and its J-n change (release_id, release_offset_days),
-- of a deliverable or of a lever retained without one; the right is the
-- project owner's (is_project_owner), never the client's. Before the
-- validation the Brief's own writes apply (this refuses).

create function public.move_marketing_action(
  p_kind text, p_id uuid, p_release_id uuid, p_offset_days integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project uuid;
begin
  if p_kind = 'deliverable' then
    select project_id into v_project from public.strategy_deliverables where id = p_id;
  elsif p_kind = 'lever' then
    select project_id into v_project from public.levers where id = p_id;
  else
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  if v_project is null or not public.can_see_project(v_project) then
    raise exception 'action_not_found';
  end if;
  if not public.is_project_owner(v_project) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.project_stages s
      join public.stage_definitions d on d.id = s.stage_definition_id
     where s.project_id = v_project and d.key = 'launch_strategy'
       and s.state = 'validated') then
    raise exception 'strategy_not_validated';
  end if;
  if p_offset_days is not null and abs(p_offset_days) > 365 then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  -- The composite keys (release_id, project_id) refuse another project's
  -- release.
  if p_kind = 'deliverable' then
    update public.strategy_deliverables
       set release_id = p_release_id, release_offset_days = p_offset_days
     where id = p_id;
  else
    update public.levers
       set release_id = p_release_id, release_offset_days = p_offset_days
     where id = p_id;
  end if;
end;
$$;
revoke execute on function public.move_marketing_action(text, uuid, uuid, integer) from public, anon;
grant execute on function public.move_marketing_action(text, uuid, uuid, integer) to authenticated;
