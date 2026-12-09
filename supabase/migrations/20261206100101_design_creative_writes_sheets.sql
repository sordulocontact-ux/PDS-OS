-- « Elle écrit aussi les fiches » (audit du parcours Marketing, 04/12/2026,
-- decision of Sacha 05/12/2026, .tickets/2026-12-04-audit-parcours/CODER.md):
-- the project's owner designates the responsible créatif once and says, in
-- the same gesture, whether she also writes the contents' sheets. Ibé asked
-- for each sheet to be designated one by one (ticket « Workflow
-- Conception »); it is still the owner who assigns, by an explicit click,
-- but once for every sheet, and each sheet's responsible can still be
-- changed on the sheet (assign_design_responsible, scope 'sheet').
--
-- * design_workspaces.creative_writes_sheets: the owner's answer;
-- * assign_design_creative: opens the Conception (start_design, idempotent),
--   designates the responsible créatif, records the answer and, on « Oui »,
--   gives her every sheet without a responsible, or held by the previous
--   responsible créatif (the sheets someone else was given stay theirs);
-- * a sheet created later (an action added by a revision of the Brief de
--   sortie) gets her as its responsible while the answer is « Oui », in the
--   owner's name (who answered), never a suggestion turned into an
--   assignment by itself.

alter table public.design_workspaces
  add column creative_writes_sheets boolean not null default false;

create function public.assign_design_creative(
  p_project_id uuid, p_person_id uuid, p_writes_sheets boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_previous uuid;
  v_sheet uuid;
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  perform public.start_design(p_project_id);
  select a.person_id into v_previous from public.design_assignments a
   where a.project_id = p_project_id and a.scope = 'direction' and a.ended_at is null;
  perform public.assign_design_responsible(p_project_id, 'direction', null, p_person_id);
  update public.design_workspaces
     set creative_writes_sheets = coalesce(p_writes_sheets, false)
   where project_id = p_project_id;
  if coalesce(p_writes_sheets, false) then
    for v_sheet in
      select s.id from public.design_sheets s
        left join public.design_assignments a
          on a.project_id = s.project_id and a.scope = 'sheet'
         and a.sheet_id = s.id and a.ended_at is null
       where s.project_id = p_project_id
         and (a.id is null
              or (v_previous is not null and a.person_id = v_previous
                  and a.person_id <> p_person_id))
    loop
      perform public.assign_design_responsible(p_project_id, 'sheet', v_sheet, p_person_id);
    end loop;
  end if;
end;
$$;
revoke execute on function public.assign_design_creative(uuid, uuid, boolean) from public, anon;
grant execute on function public.assign_design_creative(uuid, uuid, boolean) to authenticated;

-- A sheet created while the answer is « Oui »: the responsible créatif
-- writes it, assigned by whoever designated her.
create function public.design_sheets_creative_writes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_direction public.design_assignments%rowtype;
begin
  if not exists (
    select 1 from public.design_workspaces w
     where w.project_id = new.project_id and w.creative_writes_sheets) then
    return new;
  end if;
  select a.* into v_direction from public.design_assignments a
   where a.project_id = new.project_id and a.scope = 'direction' and a.ended_at is null;
  if not found then
    return new;
  end if;
  insert into public.design_assignments
    (organization_id, project_id, scope, sheet_id, person_id, assigned_by)
  values (new.organization_id, new.project_id, 'sheet', new.id,
          v_direction.person_id, v_direction.assigned_by);
  return new;
end;
$$;
revoke execute on function public.design_sheets_creative_writes() from public, anon, authenticated;

create trigger z_creative_writes
  after insert on public.design_sheets
  for each row execute function public.design_sheets_creative_writes();
