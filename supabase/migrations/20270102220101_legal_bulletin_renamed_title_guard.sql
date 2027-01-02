-- A title renamed after its SACEM 725 bulletin was generated: the version to
-- sign still carries the former one. Its signer can no longer sign nor deposit
-- it until a new version is generated; a signature already given stays. One
-- comparison, read by PDS's screen too (computed field of legal_formalities):
-- the title written on the latest version, when it was a provisional one or one
-- PDS OS had filled in.
create function public.stale_title(f public.legal_formalities)
returns text
language sql
stable
set search_path to ''
as $$
  select w.written
    from (select d.content -> 'title' ->> 'value' as written,
                 d.content -> 'title' ->> 'source' as source
            from public.legal_formality_documents d
           where d.formality_id = f.id
           order by d.version desc
           limit 1) w
    join public.masters m on m.id = f.master_id
   where w.written <> ''
     and regexp_replace(w.written, '^\s+|\s+$', '', 'g')
         <> regexp_replace(m.title, '^\s+|\s+$', '', 'g')
     and (w.written like '%(à nommer)' or w.source is distinct from 'Saisi');
$$;

revoke execute on function public.stale_title(public.legal_formalities) from public, anon;
grant execute on function public.stale_title(public.legal_formalities) to authenticated;

CREATE OR REPLACE FUNCTION public.get_contact_signatures(p_contact_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_link public.project_contact_links%rowtype := public.contact_link_of(p_contact_token);
begin
  if v_link.id is null then
    return jsonb_build_object('contracts', '[]'::jsonb, 'bulletins', '[]'::jsonb);
  end if;
  return jsonb_build_object(
    'contracts', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', c.id,
               'title', c.title,
               'status', c.status,
               'version', (select max(d.version) from public.contract_documents d
                            where d.contract_id = c.id),
               'sentVia', c.sent_via,
               'sentHow', c.sent_how,
               'sentOn', c.sent_on,
               'signedOn', c.signed_on,
               'deposit', (select jsonb_build_object('fileName', f.file_name, 'at', f.created_at)
                             from public.contract_files f
                            where f.contract_id = c.id and f.category = 'signed'
                              and f.via_contact_id = v_link.contact_id
                            order by f.created_at desc limit 1),
               'at', c.created_at)
             order by c.created_at), '[]'::jsonb)
        from public.contracts c
        join public.legal_agreement_needs n on n.contract_id = c.id
       where n.project_id = v_link.project_id and n.contact_id = v_link.contact_id
         and c.project_id = v_link.project_id and c.status <> 'terminated'),
    'bulletins', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', s.id,
               'title', m.title,
               'version', s.document_version,
               'status', s.status,
               'stale', s.status = 'pending' and public.stale_title(f) is not null,
               'via', s.via,
               'signedAt', s.signed_at,
               'signedOn', s.signed_on,
               'at', d.created_at)
             order by d.created_at), '[]'::jsonb)
        from public.legal_formality_signatures s
        join public.legal_formalities f on f.id = s.formality_id
        join public.legal_formality_documents d
          on d.formality_id = f.id and d.version = s.document_version
        join public.masters m on m.id = f.master_id
       where s.contact_id = v_link.contact_id and f.project_id = v_link.project_id
         and f.status in ('signatures_pending', 'ready_to_submit')
         and s.document_version = (select max(x.version) from public.legal_formality_documents x
                                    where x.formality_id = f.id)));
end;
$function$;

CREATE OR REPLACE FUNCTION public.open_signed_return_slot(p_contact_token text, p_kind text, p_object_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_contract public.contracts%rowtype;
  v_sig public.legal_formality_signatures%rowtype;
  v_contact uuid;
  v_status text;
begin
  if p_kind = 'contract' then
    v_contract := public.contact_contract(p_contact_token, p_object_id);
    if v_contract.id is null then
      raise exception 'signature_link_closed' using errcode = 'P0001';
    end if;
    if v_contract.status <> 'sent' then
      raise exception 'contract_not_sent' using errcode = 'P0001';
    end if;
    v_contact := public.contract_contact(v_contract.id);
    if exists (select 1 from public.contract_files
                where contract_id = v_contract.id and category = 'signed'
                  and via_contact_id = v_contact) then
      raise exception 'already_deposited' using errcode = 'P0001';
    end if;
    return public.open_signed_return_slot_for(v_contract.organization_id, v_contract.project_id,
                                              v_contact, 'contract', v_contract.id, v_contract.id);
  elsif p_kind = 'bulletin' then
    v_sig := public.contact_bulletin_signature(p_contact_token, p_object_id);
    if v_sig.id is null then
      raise exception 'signature_link_closed' using errcode = 'P0001';
    end if;
    select status into v_status from public.legal_formalities where id = v_sig.formality_id;
    if v_sig.status <> 'pending' or v_status <> 'signatures_pending' then
      raise exception 'formality_signature_closed' using errcode = 'P0001';
    end if;
    if exists (select 1 from public.legal_formalities f
                where f.id = v_sig.formality_id and public.stale_title(f) is not null) then
      raise exception 'bulletin_being_updated' using errcode = 'P0001';
    end if;
    return public.open_signed_return_slot_for(
      v_sig.organization_id,
      (select project_id from public.legal_formalities where id = v_sig.formality_id),
      v_sig.contact_id, 'bulletin', v_sig.id, v_sig.formality_id);
  end if;
  raise exception 'invalid_input' using errcode = '23514';
end;
$function$;

CREATE OR REPLACE FUNCTION public.submit_signed_bulletin(p_contact_token text, p_signature_id uuid, p_path text, p_file_name text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_sig public.legal_formality_signatures%rowtype :=
    public.contact_bulletin_signature(p_contact_token, p_signature_id);
  v public.legal_formalities%rowtype;
  v_bytes bigint;
  v_to uuid;
begin
  if v_sig.id is null then
    raise exception 'signature_link_closed' using errcode = 'P0001';
  end if;
  select * into v_sig from public.legal_formality_signatures where id = v_sig.id for update;
  -- Renamed between the upload slot and the deposit.
  if v_sig.status = 'pending'
     and exists (select 1 from public.legal_formalities f
                  where f.id = v_sig.formality_id and public.stale_title(f) is not null) then
    raise exception 'bulletin_being_updated' using errcode = 'P0001';
  end if;
  v_bytes := public.use_signed_return_slot('bulletin', v_sig.id, p_path);
  perform public.settle_formality_signature(
    v_sig, 'link', 'Déposé par son lien privé', (now() at time zone 'Europe/Paris')::date,
    p_path, p_file_name, v_bytes);
  select * into v from public.legal_formalities where id = v_sig.formality_id;
  select coalesce(v.responsible_person_id, p.owner_person_id) into v_to
    from public.projects p where p.id = v.project_id;
  if v_to is not null then
    -- The subject is the title: the notification opens its SACEM démarche.
    perform public.notify(v.organization_id, v_to, 'legal_bulletin_signed', v.project_id,
                          v.master_id);
  end if;
end;
$function$;
