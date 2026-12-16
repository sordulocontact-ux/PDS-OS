-- A call whose recording is in has taken place, even before the hour it was planned
-- for (Sacha 16/12/2026: recorded early, the deal stayed blocked in « Contacté » with
-- negotiation_needs_call). Same two functions as before, only the guard changes:
-- set_deal_stage (20261215130101) and send_deal_memo_to_direction (20261202170101).

create or replace function public.set_deal_stage(
  p_deal_id uuid,
  p_stage text,
  p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_from text;
  v_note text := public.clean_deal_text(p_note, 2000);
  v_director boolean;
  v_agreement text;
begin
  v := public.lock_deal_for_write(p_deal_id);
  if p_stage is null
     or p_stage not in ('to_contact', 'call_planned', 'negotiation', 'agreement',
                        'contracting', 'signed') then
    raise exception 'invalid_stage' using errcode = '22023';
  end if;
  if p_stage = v.stage then
    raise exception 'stage_unchanged' using errcode = 'P0001';
  end if;
  v_from := v.stage;
  v_director := public.has_permission(v.organization_id, 'validate');

  v_agreement := case p_stage
    when 'agreement' then case when v_director then 'validated' else 'pending' end
    when 'contracting' then v.agreement_status
    when 'signed' then v.agreement_status
    else null
  end;
  if p_stage = 'agreement'
     and not exists (select 1 from public.deal_terms t
                      where t.deal_id = v.id and t.state <> 'to_define') then
    raise exception 'agreement_needs_terms' using errcode = 'P0001';
  end if;
  -- A negotiation follows a call that took place (Sacha 21/11/2026).
  if p_stage = 'negotiation'
     and not exists (select 1 from public.calls c
                      where c.deal_id = v.id
                        and (c.occurred_at <= now() or c.audio_path is not null)) then
    raise exception 'negotiation_needs_call' using errcode = 'P0001';
  end if;
  if p_stage = 'contracting' and v.agreement_status is distinct from 'validated' then
    raise exception 'agreement_not_validated' using errcode = 'P0001';
  end if;
  if p_stage = 'signed' and v_from <> 'contracting' then
    raise exception 'not_contracting' using errcode = 'P0001';
  end if;
  if p_stage = 'signed'
     and not exists (select 1 from public.contracts c
                      where c.id = public.deal_contract_id(v) and c.status = 'signed') then
    raise exception 'contract_not_signed' using errcode = 'P0001';
  end if;

  update public.deals
     set stage = p_stage,
         agreement_status = v_agreement,
         agreement_decided_by = case when p_stage = 'agreement' and v_director
                                     then public.auth_person_id()
                                     when v_agreement is null then null
                                     else agreement_decided_by end,
         agreement_decided_at = case when p_stage = 'agreement' and v_director then now()
                                     when v_agreement is null then null
                                     else agreement_decided_at end,
         stage_changed_by = public.auth_person_id(),
         stage_changed_at = now()
   where id = p_deal_id
  returning * into v;
  perform public.log_deal_event(v, 'stage', v_from, p_stage, v_note,
    case when p_stage = 'agreement' then jsonb_build_object('agreement', v_agreement)
         else '{}'::jsonb end);
end;
$$;


create or replace function public.send_deal_memo_to_direction(p_deal_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_latest public.deal_memos%rowtype;
  v_director boolean;
  v_id uuid;
  v_number integer;
begin
  v := public.lock_deal_for_write(p_deal_id);
  if v.stage not in ('call_planned', 'negotiation') then
    raise exception 'memo_not_now' using errcode = 'P0001';
  end if;
  if v.stage = 'call_planned'
     and not exists (select 1 from public.calls c
                      where c.deal_id = v.id
                        and (c.occurred_at <= now() or c.audio_path is not null)) then
    raise exception 'negotiation_needs_call' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.deal_call_proposals p
              where p.deal_id = v.id and p.kind = 'term' and p.status = 'proposed') then
    raise exception 'terms_to_check' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.deal_terms t
                  where t.deal_id = v.id and t.state <> 'to_define') then
    raise exception 'memo_no_terms' using errcode = 'P0001';
  end if;
  select * into v_latest from public.deal_memos
   where deal_id = v.id order by number desc limit 1;
  if found and v_latest.status = 'draft' and v_latest.submitted_at is not null
     and v_latest.changes_at is null and v_latest.reopened_at is null then
    raise exception 'memo_submitted' using errcode = 'P0001';
  end if;

  v_director := public.has_permission(v.organization_id, 'validate');
  -- The memo comes after the call: the negotiation it opens.
  if v.stage = 'call_planned' then
    perform public.deal_memo_moves(v, null, 'negotiation', null);
    select * into v from public.deals where id = v.id;
  end if;
  v_id := public.snapshot_deal_memo(v, case when v_director then 'validated' else 'draft' end);
  select number into v_number from public.deal_memos where id = v_id;
  if v_director then
    perform public.log_deal_event(v, 'memo_validated', null, null, null,
      jsonb_build_object('memo', v_id, 'number', v_number, 'direct', true));
    perform public.deal_memo_moves(v, v_id, 'agreement', 'validated');
  else
    update public.deal_memos
       set submitted_by = public.auth_person_id(), submitted_at = now()
     where id = v_id;
    perform public.log_deal_event(v, 'memo_submitted', null, null, null,
      jsonb_build_object('memo', v_id, 'number', v_number));
  end if;
  return v_id;
end;
$$;

