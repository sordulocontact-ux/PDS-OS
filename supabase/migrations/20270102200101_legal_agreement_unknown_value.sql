-- A template's field the app does not know never blocks a contract: it is
-- typed on the contract, like a deal's term (test PDS Mic C2, 02/01/2027).

create or replace function public.set_legal_agreement_value(p_need_id uuid, p_field text, p_value text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_need public.legal_agreement_needs%rowtype;
  v_value text := nullif(btrim(coalesce(p_value, '')), '');
begin
  select * into v_need from public.legal_agreement_needs where id = p_need_id for update;
  -- Same rights as the fee of an agreement (approve_contract_mapping).
  if not found or public.auth_person_id() is null
     or not public.has_permission(v_need.organization_id, 'manage_legal')
     or not public.can_see_project(v_need.project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_need.contract_id is not null then
    raise exception 'agreement_already_generated';
  end if;
  -- Only what no source of a project gives: a deal's terms, and a field of
  -- the template the app reads nowhere.
  if p_field is null or p_field !~ '^[a-z0-9_.]{1,60}$'
     or not (p_field ~ '^deal\.'
       or (p_field !~ '^(personne|projet)\.'
           and p_field not in ('titre.nom', 'remuneration', 'organisation.nom', 'contrat.date')
           and exists (select 1 from public.contract_templates t
                        where t.id = v_need.template_id and p_field = any (t.fields)))) then
    raise exception 'contract_field_invalid' using errcode = '22023';
  end if;
  if char_length(coalesce(v_value, '')) > 2000 then
    raise exception 'contract_value_too_long' using errcode = '22023';
  end if;
  update public.legal_agreement_needs
     set typed_values = case when v_value is null then typed_values - p_field
                             else typed_values || jsonb_build_object(p_field, v_value) end
   where id = p_need_id;
end;
$$;
