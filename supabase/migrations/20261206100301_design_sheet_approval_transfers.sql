-- « La validation vaut transfert » (audit du parcours Marketing,
-- 04/12/2026, G8; decision of Sacha 05/12/2026): once the direction
-- validates a version of a Fiche, it leaves for the Production by itself,
-- as Ibé's ticket « Workflow Conception » asked (« chaque fiche validée part
-- en Production seule »). « Transférer en Production » was a gesture of the
-- project's owner for nothing.
--
-- Same writes as handoff_design_sheet (20261203190101), made when the
-- submission of a sheet turns 'approved', in the validator's name. A sheet
-- validated before this migration and never transferred keeps its owner's
-- « Transférer en Production » (handoff_design_sheet, unchanged): nothing
-- is transferred without a gesture on a project already running.

create function public.design_sheet_approval_transfers()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.design_sheets%rowtype;
  v_production uuid;
  v_state text;
begin
  if new.kind <> 'sheet' or new.sheet_id is null or new.status <> 'approved'
     or old.status = 'approved' then
    return new;
  end if;
  if exists (select 1 from public.design_handoffs h
              where h.sheet_id = new.sheet_id and h.submission_id = new.id) then
    return new;
  end if;
  select * into v from public.design_sheets where id = new.sheet_id;
  if not found then
    return new;
  end if;
  perform public.design_deliverable_ensure_strategy(v.design_deliverable_id);
  insert into public.design_handoffs
    (organization_id, project_id, sheet_id, submission_id, brief_id, confirmed_by)
  values (v.organization_id, v.project_id, v.id, new.id,
          (select b.id from public.design_briefs b where b.project_id = v.project_id
            order by b.number desc limit 1),
          public.auth_person_id());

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
  return new;
end;
$$;
revoke execute on function public.design_sheet_approval_transfers() from public, anon, authenticated;

create trigger y_approval_transfers
  after update of status on public.design_submissions
  for each row execute function public.design_sheet_approval_transfers();
