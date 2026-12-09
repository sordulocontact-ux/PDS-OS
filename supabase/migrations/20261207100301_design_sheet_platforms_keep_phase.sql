-- Compléter les plateformes d'une Fiche validée (20261207100201) ne doit pas la rouvrir :
-- l'état d'une Fiche se lit de sa date de dernière modification (une Fiche modifiée après
-- sa validation repart en brouillon, lib/design/journey-context.ts). Joué le 07/12 sur un
-- projet de test, la Fiche validée était retombée « à écrire ». Ce complément garde donc
-- la date de dernière modification ; une modification faite dans la Fiche la change
-- toujours.
create function public.design_sheets_keep_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(current_setting('pds.sheet_platforms_completion', true), '') = 'on' then
    new.updated_at := old.updated_at;
  end if;
  return new;
end;
$$;
-- After a_set_updated_at (triggers of the same timing run in name order).
create trigger ab_keep_updated_at
  before update on public.design_sheets
  for each row execute function public.design_sheets_keep_updated_at();

create or replace function public.set_design_sheet_platforms(p_sheet_id uuid, p_platforms text[])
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
  perform set_config('pds.sheet_platforms_completion', 'on', true);
  update public.design_sheets
     set platforms = (select array_agg(distinct x order by x) from unnest(p_platforms) x)
   where id = s.id;
  perform set_config('pds.sheet_platforms_completion', 'off', true);
end;
$$;
revoke execute on function public.set_design_sheet_platforms(uuid, text[]) from public, anon;
grant execute on function public.set_design_sheet_platforms(uuid, text[]) to authenticated;
