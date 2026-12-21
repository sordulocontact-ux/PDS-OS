-- The rhythm of a deal memo's reminders (20261217180101): due by Paris days from 24 h, by the
-- clock under it; a rhythm outside the five is refused.
begin;
select plan(8);

create function pg_temp.m(p_every int, p_last timestamptz, p_reminded timestamptz default null)
returns public.deal_memos language sql as $$
  select jsonb_populate_record(null::public.deal_memos, jsonb_build_object(
    'reminder_every_hours', p_every, 'sent_at', p_last, 'reminded_at', p_reminded))
$$;

select ok(not public.deal_memo_reminder_due(pg_temp.m(24, now())), 'every day: not the day it left');
select ok(public.deal_memo_reminder_due(pg_temp.m(24, now() - interval '1 day')), 'every day: the next day');
select ok(not public.deal_memo_reminder_due(pg_temp.m(48, now() - interval '1 day')), 'every 2 days: not after 1');
select ok(public.deal_memo_reminder_due(pg_temp.m(48, now() - interval '2 days')), 'every 2 days: after 2');
select ok(not public.deal_memo_reminder_due(pg_temp.m(5, now() - interval '4 hours')), 'every 5 h: not after 4 h');
select ok(public.deal_memo_reminder_due(pg_temp.m(5, now() - interval '5 hours')), 'every 5 h: after 5 h');
select ok(not public.deal_memo_reminder_due(
  pg_temp.m(168, now() - interval '10 days', now() - interval '3 days')), 'every week: from the last reminder');

select col_has_check('public', 'deal_memos', 'reminder_every_hours',
  'a rhythm outside the five is refused');

select * from finish();
rollback;
