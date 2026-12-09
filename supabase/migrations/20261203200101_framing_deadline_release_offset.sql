-- A deadline of the Cadrage said relative to each release (Sacha, 03/12/2026:
-- « On pitche chaque son à Spotify trois semaines avant sa sortie » showed
-- « date à choisir »). Code reads « trois semaines avant sa sortie » in the
-- quote (lib/assistant/said-date.ts, findSaidWhen) and stores -21: shown
-- « J-21 de chaque sortie », never turned into an invented date. Such a
-- deadline is confirmed without a date: it has its offset instead. A line
-- has one or the other, never both.
alter table public.framing_deadlines
  add column release_offset_days integer,
  add constraint framing_deadlines_release_offset_range
    check (release_offset_days is null or release_offset_days between -365 and 365),
  add constraint framing_deadlines_date_or_offset
    check (due_date is null or release_offset_days is null);

alter table public.framing_deadlines
  drop constraint framing_deadlines_confirmed_dated,
  add constraint framing_deadlines_confirmed_dated
    check (review_status <> 'confirmed' or due_date is not null
           or release_offset_days is not null);

grant insert (release_offset_days), update (release_offset_days)
  on public.framing_deadlines to authenticated;
