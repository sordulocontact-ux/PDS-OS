-- The direction's decisions in a campaign (audit du parcours Marketing,
-- 04/12/2026, B4): the journey gives them to the direction
-- (lib/activations/actors.ts, `kind: "validate"`: a press message to
-- validate, a payment to approve or to verify, the agency's report), but the
-- database only let the activation's writers make them (activation_can_write),
-- so the direction read « À vous » without a button. A PDS validator
-- (marketing_can_validate: the director, a creative director of the project)
-- now makes these decisions, and only these; everything else stays the
-- writers' (the project's owner, the activation's owner).
--
-- Bodies copied from 20261011000201 (messages), 20261011000301 (payments)
-- and 20261011000401 (agency reports); only the right changes.

-- A message: validate it or send it back, once submitted.
create or replace function public.advance_activation_message(
  p_message_id uuid, p_action text, p_comment text, p_sent_on date, p_proof_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.activation_messages%rowtype;
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
  v_proof text := nullif(btrim(coalesce(p_proof_url, '')), '');
begin
  select * into v from public.activation_messages where id = p_message_id for update;
  if not found or not public.can_see_project(v.project_id) then
    raise exception 'message_not_found';
  end if;
  if not public.activation_can_write(v.activation_id)
     and not (p_action in ('validate', 'request_changes')
              and v.status = 'to_validate'
              and public.marketing_can_validate(v.project_id)) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  perform set_config('pds.activation_message', 'on', true);
  case p_action
    when 'submit' then
      if v.status <> 'draft' then raise exception 'invalid_transition'; end if;
      update public.activation_messages set status = 'to_validate', review_comment = null
       where id = v.id;
    when 'validate' then
      if v.status not in ('draft', 'to_validate') then raise exception 'invalid_transition'; end if;
      update public.activation_messages
         set status = 'validated', validated_by = public.auth_person_id(), validated_at = now()
       where id = v.id;
    when 'request_changes' then
      if v.status <> 'to_validate' then raise exception 'invalid_transition'; end if;
      if v_comment is null then raise exception 'comment_required' using errcode = '23514'; end if;
      update public.activation_messages set status = 'draft', review_comment = left(v_comment, 2000)
       where id = v.id;
    when 'declare_sent' then
      if v.status <> 'validated' then raise exception 'invalid_transition'; end if;
      if p_sent_on is null or p_sent_on > current_date then
        raise exception 'invalid_input' using errcode = '23514';
      end if;
      update public.activation_messages
         set status = 'sent_declared', sent_declared_by = public.auth_person_id(),
             sent_declared_at = now(), sent_on = p_sent_on, sent_proof_url = v_proof,
             sent_note = left(v_comment, 1000)
       where id = v.id;
    when 'cancel' then
      if v.status in ('sent_declared', 'cancelled') then raise exception 'invalid_transition'; end if;
      update public.activation_messages set status = 'cancelled' where id = v.id;
    else
      raise exception 'invalid_input' using errcode = '23514';
  end case;
  perform set_config('pds.activation_message', 'off', true);
  perform public.log_activation_event(v.activation_id, 'message.' || p_action, v.id, null,
    jsonb_build_object('kind', v.kind, 'target', v.target_id), v_comment);
end;
$$;

-- A payment: the « bon à payer » (or a dispute) once the invoice is to
-- validate; the verification (with its proof) once the payment is declared.
create or replace function public.advance_influence_payment(
  p_payment_id uuid, p_status text, p_note text, p_proof_file_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.influence_payments%rowtype;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  select * into v from public.influence_payments where id = p_payment_id for update;
  if not found or not public.can_read_project_budget(v.project_id) then
    raise exception 'payment_not_found';
  end if;
  if not public.activation_can_write(v.activation_id)
     and not (public.marketing_can_validate(v.project_id)
              and ((v.status = 'to_validate' and p_status in ('ready_to_pay', 'dispute'))
                   or (v.status = 'paid_declared' and p_status in ('paid_verified', 'dispute')))) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_status not in ('not_requested', 'document_expected', 'to_validate', 'ready_to_pay',
                      'paid_declared', 'paid_verified', 'dispute') then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  if p_status = 'ready_to_pay' and not exists (
    select 1 from public.influence_agreements g
     where g.target_id = v.target_id and g.status = 'accepted') then
    raise exception 'agreement_required';
  end if;
  if p_status = 'paid_verified' and (p_proof_file_id is null or not exists (
    select 1 from public.activation_files f
     where f.id = p_proof_file_id and f.activation_id = v.activation_id
       and f.kind = 'payment_proof')) then
    raise exception 'proof_required';
  end if;
  if p_status = 'dispute' and v_note is null then
    raise exception 'comment_required' using errcode = '23514';
  end if;
  perform set_config('pds.influence_payment', 'on', true);
  update public.influence_payments
     set status = p_status, status_note = left(v_note, 1000),
         proof_file_id = case when p_status = 'paid_verified' then p_proof_file_id
                              else proof_file_id end
   where id = v.id;
  perform set_config('pds.influence_payment', 'off', true);
  perform public.log_activation_event(v.activation_id, 'payment.status', v.target_id,
    jsonb_build_object('status', v.status), jsonb_build_object('status', p_status), v_note);
end;
$$;

-- The verification's proof, uploaded by the validator who verifies: the
-- payment proof only, of an activation of a project whose budget they read.
create policy activation_files_insert_payment_proof on public.activation_files
  for insert to authenticated
  with check (
    kind = 'payment_proof'
    and public.marketing_can_validate(project_id)
    and public.can_read_project_budget(project_id)
    and exists (
      select 1 from public.marketing_activations a
       where a.id = activation_id and a.project_id = activation_files.project_id));

create policy activation_files_objects_insert_validator on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'activation-files'
    and exists (
      select 1 from public.marketing_activations a
       where a.project_id = public.try_uuid((storage.foldername(name))[2])
         and a.organization_id = public.try_uuid((storage.foldername(name))[1])
         and public.marketing_can_validate(a.project_id)
         and public.can_read_project_budget(a.project_id)));

-- The agency's report: decided by a writer or by a PDS validator.
create or replace function public.decide_agency_report(
  p_report_id uuid, p_decision text, p_comment text, p_reserves jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.agency_reports%rowtype;
  v_comment text := nullif(btrim(coalesce(p_comment, '')), '');
  v_has_reserves boolean :=
    p_reserves is not null and jsonb_typeof(p_reserves) = 'array'
    and jsonb_array_length(p_reserves) > 0;
begin
  select * into v from public.agency_reports where id = p_report_id for update;
  if not found or not public.can_see_project(v.project_id) then
    raise exception 'report_not_found';
  end if;
  if not public.activation_can_write(v.activation_id)
     and not public.marketing_can_validate(v.project_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if p_decision not in ('provisional', 'complements_requested', 'archived', 'validated')
     or (p_reserves is not null and jsonb_typeof(p_reserves) <> 'array') then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  if v.status = 'validated' then raise exception 'invalid_transition'; end if;
  if p_decision = 'complements_requested' and v_comment is null then
    raise exception 'comment_required' using errcode = '23514';
  end if;
  if p_decision = 'validated' and v_has_reserves then
    if v_comment is null then raise exception 'reason_required' using errcode = '23514'; end if;
    if not public.marketing_can_validate(v.project_id) then
      raise exception 'not_allowed' using errcode = '42501';
    end if;
  end if;
  update public.agency_reports
     set status = p_decision, reserves = case when v_has_reserves then p_reserves end,
         comment = left(v_comment, 2000), decided_by = public.auth_person_id(), decided_at = now()
   where id = v.id;
  perform public.log_activation_event(v.activation_id, 'agency.report_' || p_decision, v.id,
    null, jsonb_build_object('reserves', p_reserves), v_comment);
end;
$$;
