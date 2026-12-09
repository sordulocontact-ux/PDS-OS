-- Business module: a deal memo written by PDS may be modified even once
-- validated (Sacha 02/12/2026: « même étant validé je voudrais pouvoir
-- modifier »; « ⋯ › Modifier » of the memo's card). Its circuit is
-- 20261202150101.
--
-- « Modifier le deal memo » (reopen_deal_memo), by whoever writes the deal
-- (its negotiator, the direction), on the deal's latest memo written by PDS
-- while it is in its circuit:
--   to validate by the direction (still in « Négociation »), or validated
--   (« Accord de principe »): to send, sent and waiting for the counterpart's
--   answer, an answer received by e-mail not yet noted.
-- Refused once the counterpart's answer is noted (confirmed: « Contractua-
-- lisation »; a change asked: already back to the negotiator), or the deal
-- signed or abandoned.
-- The deal goes back to « Négociation » (the accord to be made again from
-- the next version, as after a request for changes), the memo leaves the
-- circuit — marked « modifié par <nom> », never a reason signed: the
-- negotiator writes the next version, sent to the direction as n° + 1 —, its
-- reminders stop. Nobody is told: whoever reopens is the one who rewrites
-- (the direction writing herself validates at once).
-- The project's owner who sends the memo does not reopen it: she does not
-- write the deal's terms (lock_deal_for_write).

-- 1. The memo reopened --------------------------------------------------------------------------

select public.add_deal_event_kinds(array['memo_reopened']);

alter table public.deal_memos
  add column reopened_by uuid references public.people (id),
  add column reopened_at timestamptz,
  add constraint deal_memos_reopened_check
    check ((reopened_at is null) = (reopened_by is null));

-- 2. The gesture --------------------------------------------------------------------------------

create or replace function public.reopen_deal_memo(p_memo_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
  v_from text;
begin
  -- Whoever writes the deal; the latest memo; never once signed or abandoned.
  v_memo := public.lock_deal_memo(p_memo_id);
  select * into v from public.deals where id = v_memo.deal_id;
  v_from := v.stage;
  if v_memo.source <> 'pds' then
    raise exception 'memo_not_reopenable' using errcode = 'P0001';
  end if;
  if v_memo.reopened_at is not null then
    raise exception 'memo_reopened' using errcode = 'P0001';
  end if;
  -- In its circuit: to validate (sent to the direction, no change asked), or
  -- validated in the accord de principe, the counterpart's answer not noted.
  if not ((v_memo.status = 'draft' and v_memo.submitted_at is not null
           and v_memo.changes_at is null
           and (v.stage = 'negotiation'
                or (v.stage = 'agreement' and v.agreement_status = 'pending')))
          or (v_memo.status = 'validated' and v_memo.reply_at is null
              and v.stage = 'agreement' and v.agreement_status = 'validated')) then
    raise exception 'memo_not_reopenable' using errcode = 'P0001';
  end if;

  update public.deal_memos
     set reopened_by = public.auth_person_id(), reopened_at = now(), reminders_on = false
   where id = v_memo.id;
  perform public.log_deal_event(v, 'memo_reopened', null, null, null,
    jsonb_build_object('memo', v_memo.id, 'number', v_memo.number, 'stage', v_from,
                       'status', v_memo.status));
  -- Back to the negotiation, the accord to be made again from the next
  -- version (the memo in `detail`: no second memo photographed, no
  -- notification — deal_events_memo, deal_events_notify).
  if v.stage = 'agreement' then
    update public.deals
       set stage = 'negotiation', agreement_status = null,
           agreement_decided_by = null, agreement_decided_at = null,
           stage_changed_by = public.auth_person_id(), stage_changed_at = now()
     where id = v.id
    returning * into v;
    perform public.log_deal_event(v, 'stage', 'agreement', 'negotiation', null,
      jsonb_build_object('memo', v_memo.id, 'reopened', true));
  end if;
end;
$$;
revoke execute on function public.reopen_deal_memo(uuid) from public, anon;
grant execute on function public.reopen_deal_memo(uuid) to authenticated;

-- 3. The memo reopened leaves the circuit -----------------------------------------------------

-- The next version goes to the direction (n° + 1) once the memo to validate
-- is reopened (20261202150101, `memo_submitted` unless reopened).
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
                      where c.deal_id = v.id and c.occurred_at <= now()) then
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

-- A memo reopened is no longer to validate nor to change: its next version is
-- (20261122110101, plus `memo_reopened`).
create or replace function public.validate_deal_memo(p_memo_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
begin
  select * into v_memo from public.deal_memos where id = p_memo_id for update;
  if not found then
    raise exception 'memo_not_found' using errcode = 'P0002';
  end if;
  v := public.lock_deal_for_write(v_memo.deal_id);
  if not public.has_permission(v.organization_id, 'validate') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_memo.status <> 'draft' then
    raise exception 'memo_validated' using errcode = 'P0001';
  end if;
  if v_memo.reopened_at is not null then
    raise exception 'memo_reopened' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.deal_memos m
              where m.deal_id = v_memo.deal_id and m.number > v_memo.number) then
    raise exception 'memo_not_latest' using errcode = 'P0001';
  end if;
  update public.deal_memos
     set status = 'validated', validated_by = public.auth_person_id(), validated_at = now()
   where id = p_memo_id;
  perform public.log_deal_event(v, 'memo_validated', null, null, null,
    jsonb_build_object('memo', p_memo_id, 'number', v_memo.number));
  -- The direction's yes on the memo is her yes on the accord.
  if v.stage in ('to_contact', 'call_planned', 'negotiation')
     or (v.stage = 'agreement' and v.agreement_status = 'pending') then
    perform public.deal_memo_moves(v, p_memo_id, 'agreement', 'validated');
  end if;
end;
$$;

create or replace function public.request_deal_memo_changes(p_memo_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
  v_reason text := public.clean_deal_text(p_reason, 2000);
begin
  v_memo := public.lock_deal_memo(p_memo_id);
  select * into v from public.deals where id = v_memo.deal_id for update;
  if not public.has_permission(v.organization_id, 'validate') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_reason is null then
    raise exception 'reason_required' using errcode = '22023';
  end if;
  if v_memo.status <> 'draft' then
    raise exception 'memo_validated' using errcode = 'P0001';
  end if;
  if v_memo.reopened_at is not null then
    raise exception 'memo_reopened' using errcode = 'P0001';
  end if;
  if v_memo.changes_at is not null then
    raise exception 'memo_changes_requested' using errcode = 'P0001';
  end if;
  update public.deal_memos
     set changes_reason = v_reason, changes_by = public.auth_person_id(), changes_at = now()
   where id = p_memo_id;
  perform public.log_deal_event(v, 'memo_changes_requested', null, null, v_reason,
    jsonb_build_object('memo', p_memo_id, 'number', v_memo.number));
  -- Changes asked on the accord: back to the negotiation, her reason said.
  if v.stage = 'agreement' and v.agreement_status = 'pending' then
    perform public.deal_memo_moves(v, p_memo_id, 'negotiation', null, v_reason);
  end if;
end;
$$;
