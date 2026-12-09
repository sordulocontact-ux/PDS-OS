-- Business module: the deal memo written by PDS, sent to the counterpart and
-- confirmed by her (lot L1 of « Deals : le parcours réel d'Ibé », réunion
-- avec Ibé du 30/11/2026; proto docs/protos/deals-parcours.html v5, STEPS
-- recap → memo → send → wait → reply → ctr).
--
-- The circuit of a memo WRITTEN BY PDS (source 'pds'):
--   « Envoyer le deal memo à la direction » (send_deal_memo_to_direction):
--     the photo of the terms, numbered after the last one; the deal stays in
--     « Négociation », the memo « à valider ». Written by the direction: it is
--     validated at once (as the negotiation objective).
--   The direction validates (validate_deal_memo, unchanged) → « Accord de
--     principe » validated: the sending is open. Or she asks for changes
--     (request_deal_memo_changes, unchanged): back to the negotiator.
--   Who sends (lock_deal_for_memo 'send'): the owner of the deal's project if
--     it has one, else its negotiator; the direction always. The project's
--     owner does not write the deal: this gesture only is given to her here.
--   By e-mail (record_deal_memo_mailed, the mail itself leaves from
--     lib/deals/memo-mail-out.ts) or « Je l'ai envoyé autrement »
--     (record_deal_memo_sent_otherwise: WhatsApp, their e-mail, in person, and
--     the day). The sending NO LONGER moves the deal to « Contractualisation »
--     (Ibé's bug of 30/11: « envoyé autrement validé d'office », and a request
--     for changes looping): the counterpart's answer is awaited.
--   Reminders (by e-mail only): « Chaque jour à 10 h », in the same thread
--     (the Message-ID kept), one a day, 7 at most, then the sender is told;
--     stopped as soon as an answer is noted or received, or the deal leaves
--     the accord (cron /api/cron/deal-memo-reminders, service role).
--   The answer (record_deal_memo_reply), noted by the sender, the negotiator
--     or the direction: « confirme l'accord » → « Contractualisation »;
--     « demande une modification » (its words, required) → back to
--     « Négociation », the request kept signed by the counterpart's name; the
--     next version takes the next number.
--   An answer by e-mail (lot L5) is filed by receive_deal_memo_reply (service
--     role) with what PO reads in it (confirms / asks a change, and the exact
--     quote, dropped if not found word for word): it changes no stage and no
--     state (rule 6); a person then confirms it (source 'mail') or notes it
--     herself (« Ce n'est pas ça »).
-- A memo RECEIVED (e-mail, upload, Gmail) keeps its circuit: shown to the
-- direction → accord de principe to validate; validated; sent back →
-- « Contractualisation » (the label wrote it: its validated version sent back
-- is the agreement). Its sending may now also be done by the sender above.

-- 1. The new kinds ----------------------------------------------------------------------------

select public.add_deal_event_kinds(array['memo_reply', 'memo_reply_received',
  'memo_reminded', 'memo_reminders_done']);
select public.add_notification_kinds(array['deal_memo_replied',
  'deal_memo_reply_received', 'deal_memo_reminders_done']);

-- 2. The memo's sending and answer ------------------------------------------------------------

alter table public.deal_memos
  -- How it left: 'email' (from po@), or another way said by the sender.
  add column sent_channel text,
  -- The day it left (the sender's word when sent another way).
  add column sent_on date,
  -- The counterpart's contact it went to: the answer is signed with it.
  add column recipient_name text,
  -- The e-mail sent: its Message-ID (reminders in the same thread), its
  -- subject, its addresses { "to": [...], "cc": [...] }.
  add column sent_message_id text,
  add column sent_subject text,
  add column sent_recipients jsonb,
  add column reminders_on boolean not null default false,
  add column reminder_count integer not null default 0,
  add column reminded_at timestamptz,
  -- The last reminder sent (7 at most): the sender was told.
  add column reminders_done_at timestamptz,
  -- The counterpart's answer, noted by a person.
  add column reply_kind text,
  add column reply_text text,
  add column reply_source text,
  add column reply_by uuid references public.people (id),
  add column reply_at timestamptz,
  add constraint deal_memos_sent_channel_check
    check (sent_channel in ('email', 'whatsapp', 'their_email', 'in_person')),
  add constraint deal_memos_sent_how_check
    check ((sent_channel is null) = (sent_on is null)
           and (sent_channel is null or sent_at is not null)),
  add constraint deal_memos_sent_mail_check
    check (char_length(recipient_name) <= 300 and char_length(sent_message_id) <= 300
           and char_length(sent_subject) <= 300
           and (sent_recipients is null
                or (jsonb_typeof(sent_recipients) = 'object'
                    and octet_length(sent_recipients::text) <= 8000))),
  add constraint deal_memos_reminders_check
    check (reminder_count >= 0
           and (not reminders_on
                or (sent_channel = 'email' and sent_message_id is not null
                    and sent_recipients is not null))),
  add constraint deal_memos_reply_check
    check ((reply_at is null) = (reply_kind is null)
           and (reply_at is null) = (reply_source is null)
           and (reply_at is null or sent_at is not null)
           and reply_kind in ('confirmed', 'changes_requested')
           and reply_source in ('manual', 'mail')
           and ((reply_kind = 'changes_requested') = (reply_text is not null))
           and char_length(reply_text) <= 2000);

-- The memos sent before: by e-mail when PDS OS kept to whom.
update public.deal_memos
   set sent_channel = 'email', sent_on = (sent_at at time zone 'Europe/Paris')::date
 where sent_at is not null and sent_to is not null;

create index deal_memos_reminders_idx on public.deal_memos (reminded_at)
  where reminders_on and reminders_done_at is null and reply_at is null;

-- 3. The answers received by e-mail -----------------------------------------------------------

create table public.deal_memo_reply_mails (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  memo_id uuid not null,
  message_id text not null,
  from_text text,
  received_at timestamptz not null,
  -- The mail's text, its quoted history cut: data, never an instruction.
  body text,
  -- What PO reads in it, the quote found word for word in the body; a
  -- person confirms it (record_deal_memo_reply, source 'mail').
  read_kind text,
  read_quote text,
  created_at timestamptz not null default now(),
  constraint deal_memo_reply_mails_message_key unique (message_id),
  constraint deal_memo_reply_mails_read_check
    check ((read_kind is null) = (read_quote is null)
           and read_kind in ('confirmed', 'changes_requested')),
  constraint deal_memo_reply_mails_length_check
    check (char_length(message_id) <= 300 and char_length(from_text) <= 320
           and char_length(body) <= 20000 and char_length(read_quote) <= 2000),
  constraint deal_memo_reply_mails_memo_same_org
    foreign key (memo_id, organization_id) references public.deal_memos (id, organization_id)
    on delete cascade
);
create index deal_memo_reply_mails_memo_idx on public.deal_memo_reply_mails (memo_id, received_at desc);

comment on table public.deal_memo_reply_mails is
  'Business module: the counterpart''s answers by e-mail to a deal memo PDS sent, with what PO reads in them (kind + exact quote); filed by receive_deal_memo_reply (service role) only; they change no state.';

alter table public.deal_memo_reply_mails enable row level security;
alter table public.deal_memo_reply_mails force row level security;
revoke all on table public.deal_memo_reply_mails from anon, authenticated;
grant select on table public.deal_memo_reply_mails to authenticated;
create policy deal_memo_reply_mails_select on public.deal_memo_reply_mails
  for select to authenticated
  using (exists (select 1 from public.deal_memos m where m.id = memo_id));

-- The mail an answer was confirmed from.
alter table public.deal_memos
  add column reply_mail_id uuid references public.deal_memo_reply_mails (id) on delete set null;

-- 4. Who sends, who notes the answer ----------------------------------------------------------

-- Who sends a deal's validated memo: the owner of its project (still piloting
-- projects), else its negotiator. The direction may always (can_send).
create or replace function public.deal_memo_sender(p_deal public.deals)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.owner_person_id from public.projects p
      where p.id = p_deal.project_id and p.owner_person_id is not null
        and public.person_has_permission(p.organization_id, p.owner_person_id, 'pilot_projects')),
    p_deal.assignee_person_id);
$$;
revoke execute on function public.deal_memo_sender(public.deals) from public, anon, authenticated;

create or replace function public.can_send_deal_memo(p_deal public.deals)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_permission(p_deal.organization_id, 'validate')
      or (public.auth_person_id() is not null
          and public.auth_person_id() = public.deal_memo_sender(p_deal)
          and ((p_deal.project_id is not null and public.is_project_owner(p_deal.project_id))
               or public.has_permission(p_deal.organization_id, 'negotiate')));
$$;
revoke execute on function public.can_send_deal_memo(public.deals) from public, anon, authenticated;

-- The deal, locked, for a gesture of the memo's sending: « deal_not_found »
-- to whoever does not read it, « forbidden » to a reader who may not:
--   'send'           the sender, the direction (a memo written by PDS);
--   'send_received'  also whoever writes the deal (a memo received, as before);
--   'reply'          the sender, the negotiator, the direction.
-- « deal_closed » once signed or abandoned.
create or replace function public.lock_deal_for_memo(p_deal_id uuid, p_gesture text)
returns public.deals
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
begin
  select * into v from public.deals where id = p_deal_id for update;
  if not found or not public.can_read_deal(v.organization_id, v.assignee_person_id, v.project_id) then
    raise exception 'deal_not_found' using errcode = 'P0002';
  end if;
  if not (public.can_send_deal_memo(v)
          or (p_gesture in ('send_received', 'reply')
              and public.can_write_deal(v.organization_id, v.assignee_person_id))) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v.stage in ('signed', 'abandoned') then
    raise exception 'deal_closed' using errcode = 'P0001';
  end if;
  return v;
end;
$$;
revoke execute on function public.lock_deal_for_memo(uuid, text) from public, anon, authenticated;

-- The latest memo of a deal, locked with its deal, for a gesture of its
-- sending (`p_gesture` as above; 'send' becomes 'send_received' for a memo
-- received).
create or replace function public.lock_deal_memo_for(p_memo_id uuid, p_gesture text)
returns public.deal_memos
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
begin
  select * into v_memo from public.deal_memos where id = p_memo_id;
  if not found then
    raise exception 'memo_not_found' using errcode = 'P0002';
  end if;
  perform public.lock_deal_for_memo(v_memo.deal_id,
    case when p_gesture = 'send' and v_memo.source <> 'pds' then 'send_received' else p_gesture end);
  select * into v_memo from public.deal_memos where id = p_memo_id for update;
  if exists (select 1 from public.deal_memos m
              where m.deal_id = v_memo.deal_id and m.number > v_memo.number) then
    raise exception 'memo_not_latest' using errcode = 'P0001';
  end if;
  return v_memo;
end;
$$;
revoke execute on function public.lock_deal_memo_for(uuid, text) from public, anon, authenticated;

-- Today in Paris (the days of the sending and of the reminders).
create or replace function public.paris_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Europe/Paris')::date;
$$;
revoke execute on function public.paris_today() from public, anon;
grant execute on function public.paris_today() to authenticated, service_role;

-- 5. Sent to the direction ---------------------------------------------------------------------

-- « Envoyer le deal memo à la direction » (the negotiator, the direction):
-- the photo of the terms now, the next number. PO's terms still to check
-- (call proposals) are checked first; at least one term is written. Written
-- by the direction: validated at once, the accord de principe validated.
-- Otherwise the deal stays in « Négociation », the direction is told.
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
     and v_latest.changes_at is null then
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
revoke execute on function public.send_deal_memo_to_direction(uuid) from public, anon;
grant execute on function public.send_deal_memo_to_direction(uuid) to authenticated;

-- « Envoyer à valider » on a memo already there: a memo written by PDS no
-- longer moves the deal (it stays in « Négociation » until the direction
-- validates it); a memo received still makes the accord de principe to
-- validate (its circuit unchanged).
create or replace function public.submit_deal_memo(p_memo_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
begin
  v_memo := public.lock_deal_memo(p_memo_id);
  select * into v from public.deals where id = v_memo.deal_id for update;
  if v_memo.status <> 'draft' then
    raise exception 'memo_validated' using errcode = 'P0001';
  end if;
  if v_memo.changes_at is not null then
    raise exception 'memo_changes_requested' using errcode = 'P0001';
  end if;
  if v_memo.submitted_at is not null then
    raise exception 'memo_submitted' using errcode = 'P0001';
  end if;
  update public.deal_memos
     set submitted_by = public.auth_person_id(), submitted_at = now()
   where id = p_memo_id;
  perform public.log_deal_event(v, 'memo_submitted', null, null, null,
    jsonb_build_object('memo', p_memo_id, 'number', v_memo.number));
  if v_memo.source <> 'pds' and v.stage in ('to_contact', 'call_planned', 'negotiation') then
    perform public.deal_memo_moves(v, p_memo_id, 'agreement', 'pending');
  end if;
end;
$$;

-- 6. Sent to the counterpart -------------------------------------------------------------------

-- The sending kept on the latest validated memo (the gestures below).
create or replace function public.deal_memo_mark_sent(
  p_memo_id uuid,
  p_channel text,
  p_sent_on date,
  p_sent_to text,
  p_recipient_name text,
  p_message_id text,
  p_subject text,
  p_recipients jsonb,
  p_reminders boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
  v_to text := public.clean_deal_text(p_sent_to, 4000);
  v_name text := public.clean_deal_text(p_recipient_name, 300);
  v_message text := public.clean_deal_text(p_message_id, 300);
  v_subject text := public.clean_deal_text(p_subject, 300);
begin
  v_memo := public.lock_deal_memo_for(p_memo_id, 'send');
  select * into v from public.deals where id = v_memo.deal_id;
  if v_memo.status <> 'validated' then
    raise exception 'memo_not_validated' using errcode = 'P0001';
  end if;
  if v_memo.sent_at is not null then
    raise exception 'memo_sent' using errcode = 'P0001';
  end if;
  -- PDS's memo leaves once the accord de principe is validated, and then
  -- waits for the counterpart's answer.
  if v_memo.source = 'pds' and not (v.stage = 'agreement' and v.agreement_status = 'validated') then
    raise exception 'memo_not_sendable' using errcode = 'P0001';
  end if;
  if p_channel is null and v_memo.source = 'pds' then
    raise exception 'sent_channel_required' using errcode = '22023';
  end if;
  if p_channel is not null
     and p_channel not in ('email', 'whatsapp', 'their_email', 'in_person') then
    raise exception 'sent_channel_required' using errcode = '22023';
  end if;
  if p_channel is not null and p_sent_on is null then
    raise exception 'sent_on_required' using errcode = '22023';
  end if;
  if p_sent_on > public.paris_today() then
    raise exception 'sent_on_future' using errcode = '22023';
  end if;
  if p_sent_on < (v_memo.validated_at at time zone 'Europe/Paris')::date then
    raise exception 'sent_on_before_validation' using errcode = '22023';
  end if;
  if coalesce(p_reminders, false)
     and (p_channel is distinct from 'email' or v_message is null or p_recipients is null
          or jsonb_typeof(p_recipients -> 'to') is distinct from 'array'
          or jsonb_array_length(p_recipients -> 'to') = 0) then
    raise exception 'reminders_need_mail' using errcode = '22023';
  end if;
  update public.deal_memos
     set sent_by = public.auth_person_id(), sent_at = now(), sent_to = v_to,
         sent_channel = p_channel, sent_on = case when p_channel is not null then p_sent_on end,
         recipient_name = v_name, sent_message_id = v_message, sent_subject = v_subject,
         sent_recipients = p_recipients, reminders_on = coalesce(p_reminders, false)
   where id = p_memo_id;
  perform public.log_deal_event(v, 'memo_sent', null, null, null,
    jsonb_strip_nulls(jsonb_build_object('memo', p_memo_id, 'number', v_memo.number,
      'to', v_to, 'channel', p_channel, 'on', p_sent_on,
      'reminders', coalesce(p_reminders, false))));
  -- A memo received: its validated version sent back is the agreement.
  if v_memo.source <> 'pds' and v.stage = 'agreement' and v.agreement_status = 'validated' then
    perform public.deal_memo_moves(v, p_memo_id, 'contracting', 'validated');
  end if;
end;
$$;
revoke execute on function public.deal_memo_mark_sent(uuid, text, date, text, text, text, text, jsonb, boolean)
  from public, anon, authenticated;

-- « Envoyer » (from po@, the mail already left: lib/deals/memo-mail-out.ts):
-- to whom (the proof), the contact's name, the Message-ID, subject and
-- addresses (the reminders), « Chaque jour à 10 h ».
create or replace function public.record_deal_memo_mailed(
  p_memo_id uuid,
  p_sent_to text,
  p_recipient_name text,
  p_message_id text,
  p_subject text,
  p_recipients jsonb,
  p_reminders boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.clean_deal_text(p_sent_to, 4000) is null then
    raise exception 'sent_to_required' using errcode = '22023';
  end if;
  perform public.deal_memo_mark_sent(p_memo_id, 'email', public.paris_today(), p_sent_to,
    p_recipient_name, p_message_id, p_subject, p_recipients, p_reminders);
end;
$$;
revoke execute on function public.record_deal_memo_mailed(uuid, text, text, text, text, jsonb, boolean)
  from public, anon;
grant execute on function public.record_deal_memo_mailed(uuid, text, text, text, text, jsonb, boolean)
  to authenticated;

-- « Je l'ai envoyé autrement »: by WhatsApp, their e-mail or in person, and
-- the day; nothing is validated by it.
create or replace function public.record_deal_memo_sent_otherwise(
  p_memo_id uuid,
  p_channel text,
  p_sent_on date,
  p_recipient_name text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_channel is null or p_channel not in ('whatsapp', 'their_email', 'in_person') then
    raise exception 'sent_channel_required' using errcode = '22023';
  end if;
  perform public.deal_memo_mark_sent(p_memo_id, p_channel, p_sent_on, null,
    p_recipient_name, null, null, null, false);
end;
$$;
revoke execute on function public.record_deal_memo_sent_otherwise(uuid, text, date, text)
  from public, anon;
grant execute on function public.record_deal_memo_sent_otherwise(uuid, text, date, text)
  to authenticated;

-- The former gesture (20261122110101), kept for the memos received: to whom
-- (by e-mail), or null (another way, said nowhere: refused for a memo
-- written by PDS, whose channel is required).
create or replace function public.record_deal_memo_sent(p_memo_id uuid, p_sent_to text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_to text := public.clean_deal_text(p_sent_to, 4000);
begin
  perform public.deal_memo_mark_sent(p_memo_id,
    case when v_to is not null then 'email' end, public.paris_today(), v_to,
    null, null, null, null, false);
end;
$$;

-- 7. Reminders -----------------------------------------------------------------------------------

-- Whether the latest memo still waits for the counterpart's answer: written
-- by PDS, sent, no answer noted nor received, the deal in a validated accord.
create or replace function public.deal_memo_waits(p_memo public.deal_memos, p_deal public.deals)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_memo.source = 'pds' and p_memo.sent_at is not null and p_memo.reply_at is null
     and p_deal.stage = 'agreement' and p_deal.agreement_status = 'validated'
     and not exists (select 1 from public.deal_memo_reply_mails r where r.memo_id = p_memo.id)
     and not exists (select 1 from public.deal_memos m
                      where m.deal_id = p_memo.deal_id and m.number > p_memo.number);
$$;
revoke execute on function public.deal_memo_waits(public.deal_memos, public.deals) from public, anon, authenticated;

-- One more reminder on the memo (the mail already left); the 7th ends the
-- daily ones and tells the sender.
create or replace function public.deal_memo_count_reminder(p_memo public.deal_memos, p_deal public.deals,
                                                           p_auto boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer := p_memo.reminder_count + 1;
begin
  update public.deal_memos
     set reminder_count = v_count, reminded_at = now(),
         reminders_done_at = case when reminders_on and v_count >= 7 and reminders_done_at is null
                                  then now() else reminders_done_at end
   where id = p_memo.id;
  perform public.log_deal_event(p_deal, 'memo_reminded', null, null, null,
    jsonb_build_object('memo', p_memo.id, 'number', p_memo.number, 'count', v_count,
                       'auto', p_auto));
  if p_memo.reminders_on and v_count >= 7 and p_memo.reminders_done_at is null then
    perform public.log_deal_event(p_deal, 'memo_reminders_done', null, null, null,
      jsonb_build_object('memo', p_memo.id, 'number', p_memo.number, 'count', v_count));
  end if;
end;
$$;
revoke execute on function public.deal_memo_count_reminder(public.deal_memos, public.deals, boolean)
  from public, anon, authenticated;

-- « Relancer » (the sender, the direction): the reminder mail already left in
-- the thread of the memo sent by e-mail.
create or replace function public.remind_deal_memo(p_memo_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
begin
  v_memo := public.lock_deal_memo_for(p_memo_id, 'send');
  select * into v from public.deals where id = v_memo.deal_id;
  if not public.deal_memo_waits(v_memo, v) then
    raise exception 'memo_not_waiting' using errcode = 'P0001';
  end if;
  if v_memo.sent_message_id is null or v_memo.sent_recipients is null then
    raise exception 'memo_not_mailed' using errcode = 'P0001';
  end if;
  perform public.deal_memo_count_reminder(v_memo, v, false);
end;
$$;
revoke execute on function public.remind_deal_memo(uuid) from public, anon;
grant execute on function public.remind_deal_memo(uuid) to authenticated;

-- The reminders due today (cron, service role): reminders on, fewer than 7,
-- still waiting, sent before today and not reminded today (Paris), with what
-- the mail needs (thread, subject, addresses, who sent it).
create or replace function public.due_deal_memo_reminders()
returns table (
  memo_id uuid,
  deal_id uuid,
  organization_id uuid,
  number integer,
  message_id text,
  subject text,
  recipients jsonb,
  sent_on date,
  reminder_count integer,
  sender_name text,
  sender_email text)
language sql
stable
security definer
set search_path = ''
as $$
  select m.id, m.deal_id, m.organization_id, m.number, m.sent_message_id, m.sent_subject,
         m.sent_recipients, m.sent_on, m.reminder_count,
         btrim(p.first_name || ' ' || coalesce(p.last_name, '')), p.email
    from public.deal_memos m
    join public.deals d on d.id = m.deal_id
    left join public.people p on p.id = m.sent_by
   where m.reminders_on and m.reminders_done_at is null and m.reminder_count < 7
     and m.sent_message_id is not null
     and (m.sent_at at time zone 'Europe/Paris')::date < public.paris_today()
     and (m.reminded_at is null
          or (m.reminded_at at time zone 'Europe/Paris')::date < public.paris_today())
     and public.deal_memo_waits(m, d)
   order by m.sent_at;
$$;
revoke execute on function public.due_deal_memo_reminders() from public, anon, authenticated;
grant execute on function public.due_deal_memo_reminders() to service_role;

-- A daily reminder sent by the cron (service role): counted, once a day.
create or replace function public.record_deal_memo_auto_reminder(p_memo_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
begin
  select * into v_memo from public.deal_memos where id = p_memo_id;
  if not found then
    return false;
  end if;
  select * into v from public.deals where id = v_memo.deal_id for update;
  select * into v_memo from public.deal_memos where id = p_memo_id for update;
  if not v_memo.reminders_on or v_memo.reminders_done_at is not null
     or not public.deal_memo_waits(v_memo, v)
     or (v_memo.reminded_at is not null
         and (v_memo.reminded_at at time zone 'Europe/Paris')::date >= public.paris_today()) then
    return false;
  end if;
  perform public.deal_memo_count_reminder(v_memo, v, true);
  return true;
end;
$$;
revoke execute on function public.record_deal_memo_auto_reminder(uuid) from public, anon, authenticated;
grant execute on function public.record_deal_memo_auto_reminder(uuid) to service_role;

-- 8. The counterpart's answer ------------------------------------------------------------------

-- « Noter sa réponse » / « Confirmer : … » (the sender, the negotiator, the
-- direction), on the latest memo still waiting: 'confirmed' → the contract
-- comes next; 'changes_requested' (her words, required) → back to the
-- negotiation, her request signed with the contact's name. Source 'mail':
-- confirmed from the latest answer received by e-mail.
create or replace function public.record_deal_memo_reply(
  p_memo_id uuid,
  p_kind text,
  p_text text default null,
  p_source text default 'manual')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_memo public.deal_memos%rowtype;
  v public.deals%rowtype;
  v_text text := public.clean_deal_text(p_text, 2000);
  v_mail uuid;
  v_waits boolean;
begin
  v_memo := public.lock_deal_memo_for(p_memo_id, 'reply');
  select * into v from public.deals where id = v_memo.deal_id;
  if p_kind is null or p_kind not in ('confirmed', 'changes_requested') then
    raise exception 'reply_kind_required' using errcode = '22023';
  end if;
  if p_source is null or p_source not in ('manual', 'mail') then
    raise exception 'invalid_source' using errcode = '22023';
  end if;
  if p_kind = 'changes_requested' and v_text is null then
    raise exception 'reason_required' using errcode = '22023';
  end if;
  -- Waiting, an answer by e-mail received or not.
  v_waits := v_memo.source = 'pds' and v_memo.sent_at is not null and v_memo.reply_at is null
             and v.stage = 'agreement' and v.agreement_status = 'validated';
  if not v_waits then
    raise exception 'memo_not_waiting' using errcode = 'P0001';
  end if;
  if p_source = 'mail' then
    select r.id into v_mail from public.deal_memo_reply_mails r
     where r.memo_id = v_memo.id order by r.received_at desc limit 1;
    if v_mail is null then
      raise exception 'no_reply_mail' using errcode = 'P0001';
    end if;
  end if;
  update public.deal_memos
     set reply_kind = p_kind, reply_text = case when p_kind = 'changes_requested' then v_text end,
         reply_source = p_source, reply_by = public.auth_person_id(), reply_at = now(),
         reply_mail_id = v_mail
   where id = v_memo.id;
  perform public.log_deal_event(v, 'memo_reply', null, null,
    case when p_kind = 'changes_requested' then v_text end,
    jsonb_strip_nulls(jsonb_build_object('memo', v_memo.id, 'number', v_memo.number,
      'reply', p_kind, 'source', p_source, 'from', v_memo.recipient_name)));
  if p_kind = 'confirmed' then
    perform public.deal_memo_moves(v, v_memo.id, 'contracting', 'validated');
  else
    -- Back to the negotiation: the counterpart's request (not the direction's
    -- refusal), the accord to be made again from the next version.
    update public.deals
       set stage = 'negotiation', agreement_status = null,
           agreement_decided_by = null, agreement_decided_at = null,
           stage_changed_by = public.auth_person_id(), stage_changed_at = now()
     where id = v.id
    returning * into v;
    perform public.log_deal_event(v, 'stage', 'agreement', 'negotiation', v_text,
      jsonb_strip_nulls(jsonb_build_object('memo', v_memo.id, 'reply', p_kind,
                                           'from', v_memo.recipient_name)));
  end if;
end;
$$;
revoke execute on function public.record_deal_memo_reply(uuid, text, text, text) from public, anon;
grant execute on function public.record_deal_memo_reply(uuid, text, text, text) to authenticated;

-- An answer received by e-mail in po@'s box (lot L5, service role): filed on
-- the deal's latest memo still waiting, once per Message-ID, with what PO
-- reads in it — kept only when its quote is found word for word in the
-- mail. No stage, no state: a person confirms. Null when nothing was filed
-- (no memo waiting, the mail already filed).
create or replace function public.receive_deal_memo_reply(
  p_deal_id uuid,
  p_message_id text,
  p_from text,
  p_received_at timestamptz,
  p_text text,
  p_read_kind text default null,
  p_read_quote text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_memo public.deal_memos%rowtype;
  v_body text := left(nullif(btrim(p_text), ''), 20000);
  v_quote text := left(nullif(btrim(p_read_quote), ''), 2000);
  v_kind text := p_read_kind;
  v_id uuid;
begin
  if p_message_id is null or btrim(p_message_id) = '' then
    raise exception 'invalid_message' using errcode = '22023';
  end if;
  if exists (select 1 from public.deal_memo_reply_mails where message_id = left(p_message_id, 300)) then
    return null;
  end if;
  select * into v from public.deals where id = p_deal_id for update;
  if not found then
    return null;
  end if;
  select * into v_memo from public.deal_memos
   where deal_id = v.id order by number desc limit 1 for update;
  if not found or not (v_memo.source = 'pds' and v_memo.sent_at is not null
                       and v_memo.reply_at is null and v.stage = 'agreement'
                       and v.agreement_status = 'validated') then
    return null;
  end if;
  if v_kind is not null and v_kind not in ('confirmed', 'changes_requested') then
    raise exception 'reply_kind_required' using errcode = '22023';
  end if;
  -- PO's reading holds only with its exact quote (rule 6: the code checks).
  if v_kind is null or v_quote is null or v_body is null or strpos(v_body, v_quote) = 0 then
    v_kind := null;
    v_quote := null;
  end if;
  insert into public.deal_memo_reply_mails
    (organization_id, memo_id, message_id, from_text, received_at, body, read_kind, read_quote)
  values (v.organization_id, v_memo.id, left(p_message_id, 300), left(nullif(btrim(p_from), ''), 320),
          coalesce(p_received_at, now()), v_body, v_kind, v_quote)
  returning id into v_id;
  perform public.log_deal_event(v, 'memo_reply_received', null, null, null,
    jsonb_strip_nulls(jsonb_build_object('memo', v_memo.id, 'number', v_memo.number,
      'mail', v_id, 'read', v_kind)));
  return v_id;
end;
$$;
revoke execute on function public.receive_deal_memo_reply(uuid, text, text, timestamptz, text, text, text)
  from public, anon, authenticated;
grant execute on function public.receive_deal_memo_reply(uuid, text, text, timestamptz, text, text, text)
  to service_role;

-- 9. What the pages read -----------------------------------------------------------------------

-- For each deal the reader reads: who sends its memo (id, name), whether the
-- reader may send it or note the answer (the database decides again on each
-- gesture), and the negotiator's address (in copy of the mail).
create or replace function public.read_deal_memo_circuits(p_deal_ids uuid[])
returns table (
  deal_id uuid,
  sender_person_id uuid,
  sender_name text,
  can_send boolean,
  can_note_reply boolean,
  negotiator_email text)
language sql
stable
security definer
set search_path = ''
as $$
  select d.id, s.person_id,
         btrim(s.first_name || ' ' || coalesce(s.last_name, '')),
         public.can_send_deal_memo(d),
         public.can_send_deal_memo(d)
           or public.can_write_deal(d.organization_id, d.assignee_person_id),
         n.email
    from public.deals d
    left join lateral (select p.id as person_id, p.first_name, p.last_name
                         from public.people p
                        where p.id = public.deal_memo_sender(d)) s on true
    left join public.people n on n.id = d.assignee_person_id
   where d.id = any (p_deal_ids)
     and public.can_read_deal(d.organization_id, d.assignee_person_id, d.project_id);
$$;
revoke execute on function public.read_deal_memo_circuits(uuid[]) from public, anon;
grant execute on function public.read_deal_memo_circuits(uuid[]) to authenticated;

-- 10. The notifications --------------------------------------------------------------------------
--   deal_memo_validated       validated by the direction   → + its sender (« vous pouvez lancer l'envoi »)
--   deal_memo_replied         the answer noted             → the negotiator, the direction, the sender
--   deal_memo_reply_received  an answer came by e-mail     → the sender, the negotiator
--   deal_memo_reminders_done  the 7th reminder sent        → the sender
-- the others unchanged (20261120150101); the loop is told of each but the last.

create or replace function public.deal_memo_events_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_memo public.deal_memos%rowtype;
  v_kind text;
  v_sender uuid;
  v_person uuid;
begin
  if new.kind not in ('memo_received', 'memo_submitted', 'memo_changes_requested',
                      'memo_validated', 'memo_sent', 'memo_reply', 'memo_reply_received',
                      'memo_reminders_done')
     or (new.kind = 'memo_validated' and new.detail ? 'agreement') then
    return null;
  end if;
  select * into v from public.deals where id = new.deal_id;
  if not found then
    return null;
  end if;
  select * into v_memo from public.deal_memos where id = (new.detail ->> 'memo')::uuid;
  v_sender := public.deal_memo_sender(v);
  v_kind := case new.kind when 'memo_reply' then 'deal_memo_replied'
                          else 'deal_' || new.kind end;
  for v_person in
    select distinct x from (
      select v.assignee_person_id as x
       where new.kind in ('memo_received', 'memo_changes_requested', 'memo_validated',
                          'memo_reply', 'memo_reply_received')
      union all
      select v_memo.submitted_by
       where new.kind in ('memo_changes_requested', 'memo_validated')
      union all
      select v_sender
       where new.kind in ('memo_validated', 'memo_reply', 'memo_reply_received',
                          'memo_reminders_done')
      union all
      select public.deal_directors(v.organization_id)
       where new.kind in ('memo_submitted', 'memo_sent', 'memo_reply')
          or (new.kind = 'memo_received' and v.assignee_person_id is null)
      union all
      select l.person_id from public.deal_memo_loop l
       where new.kind <> 'memo_reminders_done'
         and l.deal_id = v.id and l.person_id is not null
         and public.deal_readable_by(v, l.person_id)
    ) people
     where x is not null
  loop
    perform public.notify(v.organization_id, v_person, v_kind, v.project_id, v.id);
  end loop;
  return null;
end;
$$;

-- The project's owner is the memo's sender: the memo's own notification
-- tells her (« vous pouvez lancer l'envoi »), never a second one.
create or replace function public.deal_events_notify_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_owner uuid;
begin
  if not (new.kind = 'agreement_validated'
          or (new.kind = 'stage' and new.to_stage = 'agreement'
              and new.detail ->> 'agreement' = 'validated'))
     or new.detail ? 'memo' then
    return null;
  end if;
  select * into v from public.deals where id = new.deal_id;
  if not found or v.project_id is null then
    return null;
  end if;
  select p.owner_person_id into v_owner from public.projects p where p.id = v.project_id;
  -- The negotiator is told by deal_events_notify; never twice.
  if v_owner is not distinct from v.assignee_person_id then
    return null;
  end if;
  perform public.notify(v.organization_id, v_owner, 'deal_agreement_validated',
                        v.project_id, v.id);
  return null;
end;
$$;

