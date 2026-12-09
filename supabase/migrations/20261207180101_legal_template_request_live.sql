-- Juridique, finitions du 07/12/2026 (« Verre clair », Hugo Lame) : a contract model asked
-- of the direction for a person of a project (« Nouveau modèle de contrat »,
-- request_contract_template) is a library object, no table of the project. Its request,
-- its validation or its refusal (set_contract_template_status) therefore moved no
-- project's version: the project's views (lib/projects/version-cache.ts) kept serving
-- « À valider » to the director after « Refuser le modèle », and the one who asked never
-- read « Envoyer une nouvelle version du modèle » until something else changed the
-- project (same cause as 20261201100301 for the Réseau).
--
-- A model asked for a project now moves that project's version on every write, its table
-- stamped (contract_templates), like project_live_tick does for the project's own tables;
-- the open page refreshes (ProjectLive). Nothing else changes.

create or replace function public.contract_templates_request_live()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project uuid := coalesce(new.requested_project_id, old.requested_project_id);
begin
  if v_project is not null then
    perform public.project_live_bump(v_project, 'contract_templates', true);
  end if;
  -- The request moved from one project to another: the former one too.
  if tg_op = 'UPDATE' and old.requested_project_id is not null
     and new.requested_project_id is not null
     and old.requested_project_id <> new.requested_project_id then
    perform public.project_live_bump(old.requested_project_id, 'contract_templates', true);
  end if;
  return null;
end;
$$;
revoke execute on function public.contract_templates_request_live()
  from public, anon, authenticated;

create trigger zz_project_live_request after insert or update on public.contract_templates
  for each row execute function public.contract_templates_request_live();
