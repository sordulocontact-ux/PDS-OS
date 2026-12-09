-- Publication d'un contenu (Sacha, 07/12/2026, proto du parcours Marketing validé) :
-- PDS OS ne publie ni ne programme rien sur YouTube, Instagram ou TikTok ; on déclare
-- « C'est programmé ». Les plateformes se choisissent dans la Fiche (champ obligatoire
-- sauf pour une pochette), au lieu d'être déduites du format, et l'écran de publication
-- les relit de la Fiche.
alter table public.design_sheets
  add column platforms text[] not null default '{}'
  constraint design_sheets_platforms_check
    check (platforms <@ array['youtube', 'instagram', 'tiktok', 'facebook']::text[]);
grant select (platforms), update (platforms) on public.design_sheets to authenticated;

-- A Fiche validated before 07/12/2026 has no platform: the project's owner names them
-- where they are needed (the publication), without reopening the Fiche. Only an empty
-- list is completed this way; a choice already written is changed in the Fiche.
create function public.set_design_sheet_platforms(p_sheet_id uuid, p_platforms text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.design_sheets%rowtype;
begin
  select * into s from public.design_sheets where id = p_sheet_id for update;
  if not found or not public.can_see_project(s.project_id) then
    raise exception 'sheet_not_found';
  end if;
  if not (public.is_project_owner(s.project_id) or public.design_sheet_can_edit(s.id)) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_platforms), 0) = 0
     or not (p_platforms <@ array['youtube', 'instagram', 'tiktok', 'facebook']::text[]) then
    raise exception 'platforms_required';
  end if;
  if cardinality(s.platforms) > 0 and not public.design_sheet_can_edit(s.id) then
    raise exception 'platforms_already_set';
  end if;
  update public.design_sheets
     set platforms = (select array_agg(distinct x order by x) from unnest(p_platforms) x),
         updated_by = public.auth_person_id()
   where id = s.id;
end;
$$;
revoke execute on function public.set_design_sheet_platforms(uuid, text[]) from public, anon;
grant execute on function public.set_design_sheet_platforms(uuid, text[]) to authenticated;
