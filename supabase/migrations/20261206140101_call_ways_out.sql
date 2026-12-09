-- A call always has a way on (audit « Calls, sessions, plan » of 04/12/2026,
-- B1 to B3; Sacha 05/12: « prends les décisions logiques »).
--
-- * « Continuer sans le compte rendu » / « Continuer sans enregistrement »:
--   a call whose processing failed, or that is over and was never recorded,
--   goes to its closing without a report (calls.report_skipped_*). Nothing
--   is lost: the recording and the transcript stay, « Réessayer » and a new
--   file stay offered, and a report that arrives later is read again.
-- * « Passer » the summary to the participants (calls.summary_skipped_*):
--   nothing is sent, the call is not held back by it.
-- * « Pas une tâche » on a point to follow (call_action_dismissals): the
--   point stays in the report, it no longer waits for a task. Reversible.
--
-- States written by functions only (rule « États : fonctions SQL »), by
-- whoever owns the call (is_call_owner); read by whoever sees it.

alter table public.calls
  add column report_skipped_at timestamptz,
  add column report_skipped_by uuid references public.people (id) on delete set null,
  add column summary_skipped_at timestamptz,
  add column summary_skipped_by uuid references public.people (id) on delete set null;

comment on column public.calls.report_skipped_at is
  'The owner went on without a report (failed processing, or never recorded): the call can be closed.';
comment on column public.calls.summary_skipped_at is
  'The owner skipped the summary to the participants: nothing was sent.';

-- « Continuer sans le compte rendu »: only when there is no report to wait
-- for — the processing failed, or the call is over and nothing was recorded.
create function public.skip_call_report(p_call_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_call public.calls%rowtype;
begin
  select * into v_call from public.calls c where c.id = p_call_id for update;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if not public.is_call_owner(p_call_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if exists (select 1 from public.call_closures cc where cc.call_id = p_call_id) then
    raise exception 'call_closed' using errcode = '23514';
  end if;
  if not (
    v_call.status = 'failed'
    or (v_call.audio_path is null
        and not exists (select 1 from public.transcripts t where t.call_id = p_call_id)
        and coalesce(v_call.ends_at,
                     v_call.occurred_at + make_interval(mins => coalesce(v_call.duration_minutes, 60)))
            <= now())
  ) then
    raise exception 'report_expected' using errcode = '23514';
  end if;
  update public.calls
     set report_skipped_at = now(), report_skipped_by = public.auth_person_id()
   where id = p_call_id;
end;
$$;

-- « Passer » the summary: once there is something to close.
create function public.skip_call_summary(p_call_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.calls c where c.id = p_call_id) then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if not public.is_call_owner(p_call_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.calls
     set summary_skipped_at = now(), summary_skipped_by = public.auth_person_id()
   where id = p_call_id and summary_skipped_at is null;
end;
$$;

revoke execute on function public.skip_call_report(uuid) from public, anon;
grant execute on function public.skip_call_report(uuid) to authenticated;
revoke execute on function public.skip_call_summary(uuid) from public, anon;
grant execute on function public.skip_call_summary(uuid) to authenticated;

-- « Pas une tâche »: one row per point of a report that is not a task.
create table public.call_action_dismissals (
  report_item_id uuid primary key references public.report_items (id) on delete cascade,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  call_id uuid not null references public.calls (id) on delete cascade,
  dismissed_by uuid references public.people (id) on delete set null,
  dismissed_at timestamptz not null default now()
);
create index call_action_dismissals_call_idx on public.call_action_dismissals (call_id);

alter table public.call_action_dismissals enable row level security;
alter table public.call_action_dismissals force row level security;

create policy call_action_dismissals_select on public.call_action_dismissals
  for select to authenticated using (public.can_see_call(call_id));

grant select on public.call_action_dismissals to authenticated;

-- Sets or lifts « Pas une tâche » on a point to follow of the call's report.
create function public.set_call_action_dismissed(p_item_id uuid, p_dismissed boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_call uuid;
  v_org uuid;
begin
  select r.call_id, i.organization_id into v_call, v_org
    from public.report_items i
    join public.call_reports r on r.id = i.report_id
   where i.id = p_item_id and i.kind = 'next_action';
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if not public.is_call_owner(v_call) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_dismissed then
    insert into public.call_action_dismissals (report_item_id, organization_id, call_id, dismissed_by)
    values (p_item_id, v_org, v_call, public.auth_person_id())
    on conflict (report_item_id) do nothing;
  else
    delete from public.call_action_dismissals where report_item_id = p_item_id;
  end if;
end;
$$;

revoke execute on function public.set_call_action_dismissed(uuid, boolean) from public, anon;
grant execute on function public.set_call_action_dismissed(uuid, boolean) to authenticated;

-- The project's pages read again when a call of theirs changes.
select public.attach_project_live();
