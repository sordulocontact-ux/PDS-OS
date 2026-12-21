-- How often a deal memo sent by e-mail is reminded (Sacha 17/12/2026: « chaque jour, deux jours,
-- trois jours, toutes les cinq heures »). Was « Chaque jour à 10 h » only.
--
-- `reminder_every_hours`: 5 (every 5 hours, in the day), 24 (every day at 10 h, the default and
-- the rule until now), 48, 72 (every 2 or 3 days at 10 h), 168 (every week at 10 h). Still 7
-- reminders at most, the 7th telling the sender (unchanged).
-- Due: 24 h and more, by Paris days (the last mail's day + N days ≤ today; 24 h is exactly the
-- old « once a day »); 5 h, by the clock (5 hours since the last mail). The hour of the day (from
-- 10 h for the day rhythms, 9 h to 19 h for every 5 hours) is the cron's: it now runs every hour
-- (vercel.json, app/api/cron/deal-memo-reminders).

alter table public.deal_memos
  add column reminder_every_hours integer not null default 24
    constraint deal_memos_reminder_every_hours_check
    check (reminder_every_hours in (5, 24, 48, 72, 168));

-- Whether a memo's next reminder is due now (its rhythm, the last mail sent: the memo or its
-- last reminder). The rest (on, not done, 7 at most, still waiting) is the callers'.
create or replace function public.deal_memo_reminder_due(p_memo public.deal_memos)
returns boolean
language sql
stable
set search_path = ''
as $$
  select case
    when p_memo.reminder_every_hours < 24 then
      now() >= coalesce(p_memo.reminded_at, p_memo.sent_at)
               + make_interval(hours => p_memo.reminder_every_hours)
    else
      (coalesce(p_memo.reminded_at, p_memo.sent_at) at time zone 'Europe/Paris')::date
        + (p_memo.reminder_every_hours / 24) <= public.paris_today()
  end;
$$;
revoke execute on function public.deal_memo_reminder_due(public.deal_memos)
  from public, anon, authenticated;

drop function if exists public.due_deal_memo_reminders();
create function public.due_deal_memo_reminders()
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
  sender_email text,
  every_hours integer)
language sql
stable
security definer
set search_path = ''
as $$
  select m.id, m.deal_id, m.organization_id, m.number, m.sent_message_id, m.sent_subject,
         m.sent_recipients, m.sent_on, m.reminder_count,
         btrim(p.first_name || ' ' || coalesce(p.last_name, '')), p.email,
         m.reminder_every_hours
    from public.deal_memos m
    join public.deals d on d.id = m.deal_id
    left join public.people p on p.id = m.sent_by
   where m.reminders_on and m.reminders_done_at is null and m.reminder_count < 7
     and m.sent_message_id is not null
     and public.deal_memo_reminder_due(m)
     and public.deal_memo_waits(m, d)
   order by m.sent_at;
$$;
revoke execute on function public.due_deal_memo_reminders() from public, anon, authenticated;
grant execute on function public.due_deal_memo_reminders() to service_role;

-- A reminder sent by the cron (service role): counted once per its rhythm.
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
     or not public.deal_memo_reminder_due(v_memo) then
    return false;
  end if;
  perform public.deal_memo_count_reminder(v_memo, v, true);
  return true;
end;
$$;
revoke execute on function public.record_deal_memo_auto_reminder(uuid) from public, anon, authenticated;
grant execute on function public.record_deal_memo_auto_reminder(uuid) to service_role;

-- « Envoyer », with the rhythm chosen under « Relance » (none: p_reminders false).
drop function if exists public.record_deal_memo_mailed(uuid, text, text, text, text, jsonb, boolean);
create function public.record_deal_memo_mailed(
  p_memo_id uuid,
  p_sent_to text,
  p_recipient_name text,
  p_message_id text,
  p_subject text,
  p_recipients jsonb,
  p_reminders boolean,
  p_reminder_every_hours integer default 24)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if public.clean_deal_text(p_sent_to, 4000) is null then
    raise exception 'sent_to_required' using errcode = '22023';
  end if;
  if p_reminder_every_hours is null or p_reminder_every_hours not in (5, 24, 48, 72, 168) then
    raise exception 'invalid_reminder_rhythm' using errcode = '22023';
  end if;
  perform public.deal_memo_mark_sent(p_memo_id, 'email', public.paris_today(), p_sent_to,
    p_recipient_name, p_message_id, p_subject, p_recipients, p_reminders);
  update public.deal_memos set reminder_every_hours = p_reminder_every_hours
   where id = p_memo_id;
end;
$$;
revoke execute on function public.record_deal_memo_mailed(uuid, text, text, text, text, jsonb, boolean, integer)
  from public, anon;
grant execute on function public.record_deal_memo_mailed(uuid, text, text, text, text, jsonb, boolean, integer)
  to authenticated;
