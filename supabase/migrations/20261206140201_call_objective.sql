-- A call's objective, written in the one call form (« + Ajouter », audit
-- « Calls, sessions, plan » of 04/12/2026) and shown in its « Préparer ».
-- `calls.purpose` is not it: it marks a framing call ('framing'). A module's
-- prepared call keeps its own objective in its link row (framing_calls…).
-- Written by whoever creates or arranges the call, under the calls' RLS.

alter table public.calls
  add column objective text
    constraint calls_objective_length check (objective is null or char_length(objective) <= 1000);

comment on column public.calls.objective is
  'What the call is for, as its organizer wrote it (the call form).';

grant insert (objective), update (objective) on public.calls to authenticated;
