-- Two bugs seen in the demo to Ibé (docs/reunions/2026-12-21-ibe.md, B1 and B2), both on a
-- contract model made from the library (Contrats › Modèles) and not from a person of a project.
--
-- 1. The model validated in the library was not offered in the Juridique for up to 5 minutes:
--    it is no table of a project, so validating it moved no project's version and the kept
--    views (lib/projects/version-cache.ts) went on offering the former list. Same cause as
--    20261201100301 (Réseau) and 20261207180101 (a model asked for a project). A model that
--    enters or leaves the validated ones now moves every project of its organization: any of
--    them may offer it. A draft of the library still moves none.
-- 2. Nobody was told that it waits to be validated: request_contract_template, the only one to
--    notify, needs a project. announce_contract_template tells the same people, without one.

-- 1 ------------------------------------------------------------------------------------------
create or replace function public.contract_templates_request_live()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_was boolean := tg_op = 'UPDATE' and old.status = 'validated';
  v_is boolean := new.status = 'validated';
  v_projects uuid[];
  v_project uuid;
begin
  -- The project it is asked for; the former one too when the request moved.
  v_projects := array[new.requested_project_id];
  if tg_op = 'UPDATE' then
    v_projects := v_projects || old.requested_project_id;
  end if;
  if v_was <> v_is then
    v_projects := v_projects || array(
      select p.id from public.projects p where p.organization_id = new.organization_id);
  end if;
  for v_project in select distinct p from unnest(v_projects) p where p is not null loop
    perform public.project_live_bump(v_project, 'contract_templates', true);
  end loop;
  return null;
end;
$$;
revoke execute on function public.contract_templates_request_live()
  from public, anon, authenticated;

-- 2 ------------------------------------------------------------------------------------------
create function public.announce_contract_template(p_template_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.contract_templates%rowtype;
  v_person uuid;
begin
  select * into v from public.contract_templates where id = p_template_id for update;
  if not found
     or not public.has_permission(v.organization_id, 'manage_legal')
     or v.created_by is distinct from public.auth_person_id() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  -- One asked for a project has told them already.
  if v.status <> 'draft' or v.requested_project_id is not null then
    raise exception 'template_wrong_status' using errcode = 'P0001';
  end if;
  for v_person in
    select m.person_id from public.memberships m
      join public.accounts a on a.id = m.approved_account_id
     where m.organization_id = v.organization_id
       and m.status = 'approved' and a.disabled_at is null
       and 'validate_contracts' = any (public.role_permissions(m.role))
       -- Told once.
       and not exists (select 1 from public.notifications n
                        where n.recipient_person_id = m.person_id
                          and n.kind = 'legal_template_to_validate'
                          and n.subject_id = p_template_id)
  loop
    perform public.notify(v.organization_id, v_person, 'legal_template_to_validate',
                          null, p_template_id);
  end loop;
end;
$$;
revoke execute on function public.announce_contract_template(uuid) from public, anon;
grant execute on function public.announce_contract_template(uuid) to authenticated;
