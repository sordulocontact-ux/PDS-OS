-- The direction chooses the participation's template at the Confirmation
-- of a collective (Sacha, 03/12/2026): the Plan d'action, where it decided
-- on templates, is no step of a collective any more. The rule « Invité en
-- featuring → Participation » carries a template of the library, validated,
-- chosen once by the direction (validate_contracts, as the template's own
-- validation); the guests' agreements still without a template take it.
-- Without one the dossier is confirmed all the same, and the rule waits for
-- the direction.

alter table public.legal_project_rules
  add column guest_template_id uuid,
  add column guest_template_by uuid references public.people (id),
  add column guest_template_at timestamptz,
  add constraint legal_project_rules_guest_template_same_org
    foreign key (guest_template_id, organization_id)
    references public.contract_templates (id, organization_id),
  add constraint legal_project_rules_guest_template_signed
    check ((guest_template_id is null) = (guest_template_by is null)
           and (guest_template_id is null) = (guest_template_at is null));

-- The participation's template, chosen by the direction.
create function public.set_legal_guest_template(p_project_id uuid, p_template_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_me uuid := public.auth_person_id();
  v_template public.contract_templates%rowtype;
begin
  select organization_id into v_org from public.projects where id = p_project_id;
  if v_org is null or v_me is null or not public.can_see_project(p_project_id) then
    raise exception 'project_not_found' using errcode = 'P0002';
  end if;
  if not public.has_permission(v_org, 'validate_contracts') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select * into v_template from public.contract_templates
   where id = p_template_id and organization_id = v_org;
  if not found or v_template.status <> 'validated' then
    raise exception 'mapping_template_not_validated' using errcode = '22023';
  end if;
  if not ('performer' = any (v_template.roles)) then
    raise exception 'mapping_template_incompatible' using errcode = '22023';
  end if;
  insert into public.legal_project_rules
    (project_id, organization_id, updated_by, updated_at,
     guest_template_id, guest_template_by, guest_template_at)
  values (p_project_id, v_org, v_me, now(), v_template.id, v_me, now())
  on conflict (project_id) do update
    set guest_template_id = excluded.guest_template_id,
        guest_template_by = excluded.guest_template_by,
        guest_template_at = excluded.guest_template_at,
        updated_by = excluded.updated_by, updated_at = excluded.updated_at;
  -- The guests' agreements still without a template, nothing generated.
  update public.legal_agreement_needs
     set template_id = v_template.id, contract_type = v_template.type
   where project_id = p_project_id
     and template_id is null and contract_id is null
     and agreement_nature = 'participation'
     and 'performer' = any (roles);
end;
$$;

revoke all on function public.set_legal_guest_template(uuid, uuid) from public, anon;
grant execute on function public.set_legal_guest_template(uuid, uuid) to authenticated;
