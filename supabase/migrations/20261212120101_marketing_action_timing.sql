-- Rétroplanning : échéance, lancement, période (Ibé 09/12/2026, D11 de
-- docs/reunions/2026-12-09-ibe.md ; décision de Sacha du 11/12/2026).
--
-- An action of the Brief de sortie had one day only (release_id +
-- release_offset_days, 20261203210101), and one could not tell a deadline
-- from a start. It now has a sort (timing_kind):
-- - 'deadline': its day is a limit (« la cover livrée pour J-21 ») ;
-- - 'launch': its day is when it starts or goes out (« capsule postée ») ;
-- - 'period': from its day to an end, in J-n of the same release too
--   (release_end_offset_days, « campagne d'influence du 10 au 20 »).
-- Null keeps the default of its type, read by the code
-- (lib/marketing/planche/types.ts, DEFAULT_TIMING), for every action written
-- before: nothing changes for them. The end is null outside a period; a
-- period « À dater » has neither start nor end, a dated one both, the end
-- never before the start. The days themselves are never stored: they are
-- read from the release, so that a release moved moves its actions.

alter table public.strategy_deliverables
  add column timing_kind text,
  add column release_end_offset_days integer,
  add constraint strategy_deliverables_timing_kind_check
    check (timing_kind in ('deadline', 'launch', 'period')),
  add constraint strategy_deliverables_end_offset_check
    check (release_end_offset_days between -365 and 365),
  add constraint strategy_deliverables_period_check
    check (
      (timing_kind is distinct from 'period' and release_end_offset_days is null)
      or (timing_kind = 'period' and (
        (release_offset_days is null and release_end_offset_days is null)
        or (release_offset_days is not null
            and release_end_offset_days is not null
            and release_end_offset_days >= release_offset_days))));

alter table public.levers
  add column timing_kind text,
  add column release_end_offset_days integer,
  add constraint levers_timing_kind_check
    check (timing_kind in ('deadline', 'launch', 'period')),
  add constraint levers_end_offset_check
    check (release_end_offset_days between -365 and 365),
  add constraint levers_period_check
    check (
      (timing_kind is distinct from 'period' and release_end_offset_days is null)
      or (timing_kind = 'period' and (
        (release_offset_days is null and release_end_offset_days is null)
        or (release_offset_days is not null
            and release_end_offset_days is not null
            and release_end_offset_days >= release_offset_days))));

-- Written like release_offset_days: by the owner while the strategy is open
-- (existing policies strategy_deliverables_*_editable, levers_*_editable),
-- column by column.
grant insert (timing_kind, release_end_offset_days),
      update (timing_kind, release_end_offset_days)
  on public.strategy_deliverables to authenticated;
grant insert (timing_kind, release_end_offset_days),
      update (timing_kind, release_end_offset_days)
  on public.levers to authenticated;

-- After the Stratégie's validation the owner still moves an action in time
-- (20261206100401): now its sort and its end too. p_end_offset_days null
-- keeps a period's length (dragged as a block); p_timing_kind null keeps
-- its sort. Same guards: the project's owner, the Stratégie validated,
-- within a year; a period « À dater » loses its end.
drop function public.move_marketing_action(text, uuid, uuid, integer);

create function public.move_marketing_action(
  p_kind text,
  p_id uuid,
  p_release_id uuid,
  p_offset_days integer,
  p_end_offset_days integer default null,
  p_timing_kind text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project uuid;
  v_kind text;
  v_start integer;
  v_end integer;
  v_new_end integer;
begin
  if p_kind = 'deliverable' then
    select project_id, timing_kind, release_offset_days, release_end_offset_days
      into v_project, v_kind, v_start, v_end
      from public.strategy_deliverables where id = p_id;
  elsif p_kind = 'lever' then
    select project_id, timing_kind, release_offset_days, release_end_offset_days
      into v_project, v_kind, v_start, v_end
      from public.levers where id = p_id;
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
  if p_timing_kind is not null
     and p_timing_kind not in ('deadline', 'launch', 'period') then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  if (p_offset_days is not null and abs(p_offset_days) > 365)
     or (p_end_offset_days is not null and abs(p_end_offset_days) > 365) then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  v_kind := coalesce(p_timing_kind, v_kind);
  if v_kind is distinct from 'period' or p_offset_days is null then
    v_new_end := null;
  elsif p_end_offset_days is not null then
    v_new_end := p_end_offset_days;
  elsif v_start is not null and v_end is not null then
    -- Moved as a block: the same length.
    v_new_end := least(365, p_offset_days + (v_end - v_start));
  else
    v_new_end := p_offset_days;
  end if;
  if v_new_end is not null and v_new_end < p_offset_days then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  -- The composite keys (release_id, project_id) refuse another project's
  -- release.
  if p_kind = 'deliverable' then
    update public.strategy_deliverables
       set release_id = p_release_id, release_offset_days = p_offset_days,
           release_end_offset_days = v_new_end,
           timing_kind = coalesce(p_timing_kind, timing_kind)
     where id = p_id;
  else
    update public.levers
       set release_id = p_release_id, release_offset_days = p_offset_days,
           release_end_offset_days = v_new_end,
           timing_kind = coalesce(p_timing_kind, timing_kind)
     where id = p_id;
  end if;
end;
$$;
revoke execute on function
  public.move_marketing_action(text, uuid, uuid, integer, integer, text)
  from public, anon;
grant execute on function
  public.move_marketing_action(text, uuid, uuid, integer, integer, text)
  to authenticated;
