-- A sheet transferred to the Production arrives there, whatever its
-- deliverable's origin (audit Marketing du 03/12/2026, bug B1: « ffff »,
-- validated then « transférée en Production », never reached it). The
-- Production, the Activations, the budget, the tasks and the journeys all
-- read the marketing deliverable from strategy_deliverables; a deliverable
-- added in the Conception (manual, a call, a decision of the Stratégie) had
-- no line there. The transfer now gives it one: the deliverable the
-- Conception added becomes a deliverable of the project, « Hors levier »
-- (or under its lever when it came from one still retained), named and
-- dated as its sheet says, and the Conception's deliverable is linked to it
-- (origin `strategy`, as when the Stratégie adopts a need of the same name,
-- design_deliverables_mirror). One object, read by every module.

-- The mirror links the Conception's deliverable the transfer names, instead
-- of adding a second one (set by handoff_design_sheet, transaction-local).
create or replace function public.design_deliverables_mirror()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_need uuid;
begin
  v_need := nullif(current_setting('pds.design_handoff_deliverable', true), '')::uuid;
  if v_need is not null then
    update public.design_deliverables
       set origin = 'strategy', strategy_deliverable_id = new.id, status = 'confirmed',
           lever_id = null, call_id = null
     where id = v_need and project_id = new.project_id
       and strategy_deliverable_id is null;
    return new;
  end if;
  select dd.id into v_need from public.design_deliverables dd
   where dd.project_id = new.project_id
     and dd.status = 'to_qualify'
     and dd.strategy_deliverable_id is null
     and lower(btrim(dd.title)) = lower(btrim(new.title))
   order by dd.created_at
   limit 1
   for update;
  if v_need is not null then
    update public.design_deliverables
       set origin = 'strategy', strategy_deliverable_id = new.id, status = 'confirmed',
           lever_id = null, call_id = null
     where id = v_need;
    return new;
  end if;
  insert into public.design_deliverables
    (organization_id, project_id, strategy_deliverable_id, origin, status, created_by)
  values (new.organization_id, new.project_id, new.id, 'strategy', 'confirmed', new.created_by)
  on conflict (strategy_deliverable_id) do nothing;
  return new;
end;
$$;

-- The project's deliverable of a Conception deliverable, created when it
-- has none (internal: called by the transfer and the backfill below).
create function public.design_deliverable_ensure_strategy(p_design_deliverable_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.design_deliverables%rowtype;
  v_sheet public.design_sheets%rowtype;
  v_id uuid;
  v_title text;
  v_format text;
  v_lever uuid;
begin
  select * into v from public.design_deliverables
   where id = p_design_deliverable_id for update;
  if not found then
    raise exception 'deliverable_not_found' using errcode = 'P0002';
  end if;
  if v.strategy_deliverable_id is not null then
    return v.strategy_deliverable_id;
  end if;
  select * into v_sheet from public.design_sheets where design_deliverable_id = v.id;
  v_title := left(coalesce(nullif(btrim(v.title), ''), nullif(btrim(v_sheet.title), ''),
                           'Livrable'), 200);
  v_format := left(nullif(btrim(coalesce(v.format, v_sheet.file_format, '')), ''), 80);
  -- Under its lever only while the Stratégie still retains it.
  select l.id into v_lever from public.levers l
   where l.id = v.lever_id and l.project_id = v.project_id
     and l.state = 'selected' and l.review_status = 'confirmed';

  perform set_config('pds.design_handoff_deliverable', v.id::text, true);
  insert into public.strategy_deliverables
    (organization_id, project_id, lever_id, title, format, due_date, created_by)
  values (v.organization_id, v.project_id, v_lever, v_title, v_format,
          v_sheet.delivery_date, coalesce(public.auth_person_id(), v.created_by))
  returning id into v_id;
  perform set_config('pds.design_handoff_deliverable', '', true);
  return v_id;
end;
$$;

revoke all on function public.design_deliverable_ensure_strategy(uuid) from public, anon, authenticated;

create or replace function public.handoff_design_sheet(p_sheet_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.design_sheets%rowtype;
  v_submission uuid;
  v_id uuid;
  v_production uuid;
  v_state text;
begin
  select * into v from public.design_sheets where id = p_sheet_id;
  if not found or not public.can_see_project(v.project_id) then
    raise exception 'sheet_not_found';
  end if;
  if not public.is_project_owner(v.project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  select s.id into v_submission from public.design_submissions s
   where s.sheet_id = v.id and s.status = 'approved'
   order by s.number desc limit 1;
  if v_submission is null then
    raise exception 'not_validated';
  end if;
  if exists (select 1 from public.design_handoffs h
             where h.sheet_id = v.id and h.submission_id = v_submission) then
    raise exception 'already_transferred';
  end if;
  -- The deliverable becomes the project's, whatever its origin.
  perform public.design_deliverable_ensure_strategy(v.design_deliverable_id);
  insert into public.design_handoffs
    (organization_id, project_id, sheet_id, submission_id, brief_id, confirmed_by)
  values (v.organization_id, v.project_id, v.id, v_submission,
          (select b.id from public.design_briefs b where b.project_id = v.project_id
            order by b.number desc limit 1),
          public.auth_person_id())
  returning id into v_id;

  -- The first transfer opens the Production.
  select s.id, s.state into v_production, v_state
    from public.project_stages s
    join public.stage_definitions sd on sd.id = s.stage_definition_id
   where s.project_id = v.project_id and sd.key = 'production'
   for update of s;
  if v_production is not null and v_state = 'not_started' then
    update public.project_stages
       set state = 'in_progress', state_changed_at = now(),
           state_changed_by = public.auth_person_id()
     where id = v_production;
  end if;
  return v_id;
end;
$$;

-- The sheets already transferred whose deliverable had no line.
do $$
declare
  r record;
begin
  for r in
    select distinct d.id
      from public.design_deliverables d
      join public.design_sheets s on s.design_deliverable_id = d.id
      join public.design_handoffs h on h.sheet_id = s.id
     where d.strategy_deliverable_id is null
  loop
    perform public.design_deliverable_ensure_strategy(r.id);
  end loop;
end;
$$;
