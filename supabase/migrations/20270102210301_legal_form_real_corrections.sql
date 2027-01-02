-- A received fiche says « certaines informations différaient » only when a known
-- value was really changed: an empty one filled is not a correction, and the
-- function answers 'corrected' only then (the form's status is unchanged).
CREATE OR REPLACE FUNCTION public._submit_legal_form_h(p_link_hash text, p_roles text[], p_other_role text, p_person jsonb, p_contribution jsonb, p_version integer)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_form public.legal_forms%rowtype;
  v_known jsonb;
  v_corrections jsonb := '{}';
  v_new jsonb := '{}';
  v_key text;
  v_value jsonb;
begin
  if p_link_hash is null then
    raise exception 'legal_form_closed' using errcode = 'P0001';
  end if;
  select * into v_form from public.legal_forms
   where token_hash = p_link_hash
   for update;
  if not found or v_form.status not in ('link_generated', 'sent') or v_form.expires_at < now() then
    raise exception 'legal_form_closed' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_person) <> 'object' or jsonb_typeof(p_contribution) <> 'object'
     or coalesce(cardinality(p_roles), 0) = 0 then
    raise exception 'legal_form_invalid' using errcode = 'P0001';
  end if;

  -- What the person was shown as known (get_legal_form).
  select coalesce(d.details, '{}')
         || jsonb_strip_nulls(jsonb_build_object('email', c.email, 'phone', c.phone))
    into v_known
    from public.network_contacts c
    left join public.contact_legal_details d on d.contact_id = c.id
   where c.id = v_form.contact_id;
  v_known := coalesce(v_known, '{}');
  for v_key, v_value in select * from jsonb_each(p_person)
  loop
    if coalesce(v_known ->> v_key, '') not in ('', '[]', '{}')
       and not public.legal_form_same_value(v_key, v_known -> v_key, v_value) then
      v_corrections := v_corrections
        || jsonb_build_object(v_key, jsonb_build_object('before', v_known -> v_key, 'after', v_value));
    else
      v_new := v_new || jsonb_build_object(v_key, v_value);
    end if;
  end loop;

  insert into public.contact_legal_details (contact_id, organization_id, details, definition_version)
  values (v_form.contact_id, v_form.organization_id, v_new, p_version)
  on conflict (contact_id) do update
    set details = public.contact_legal_details.details || excluded.details,
        definition_version = excluded.definition_version,
        updated_at = now();
  update public.network_contacts
     set email = coalesce(email, nullif(p_person ->> 'email', '')),
         phone = coalesce(phone, nullif(p_person ->> 'phone', ''))
   where id = v_form.contact_id;

  insert into public.legal_form_submissions
    (organization_id, form_id, project_id, contact_id, roles, other_role, person, contribution,
     corrections, definition_version)
  values (v_form.organization_id, v_form.id, v_form.project_id, v_form.contact_id, p_roles,
          nullif(btrim(coalesce(p_other_role, '')), ''), p_person, p_contribution,
          v_corrections, p_version);

  -- Received is not complete (JUR-06): the team checks it, then validates.
  update public.legal_forms
     set status = 'action_required', submitted_at = now(), completed_at = null
   where id = v_form.id;
  return case when v_corrections = '{}'::jsonb then 'action_required' else 'corrected' end;
end;
$function$

;
