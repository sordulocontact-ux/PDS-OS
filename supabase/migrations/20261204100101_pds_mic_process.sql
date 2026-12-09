-- Nouveau processus PDS MIC (Ibé 02/12/2026, docs/reunions/2026-12-02-process-pds-mic.md,
-- ticket .tickets/2026-12-04-pds-mic-process): « le business manager va recevoir la liste
-- des artistes et c'est lui qui sera responsable de les contacter, de négocier. C'est plus
-- la chef de projet qui va caler les calls. »
--
--   1. Calls: the call of a music deal before its accord is planned by its negotiator
--      (the member it is assigned to) or the direction, never by the project's owner any
--      more (décision: « négociateur ou direction », even for a deal without negotiator:
--      the direction then gives it one by the same gesture). negotiator_free_slots: a
--      negotiator reads his own free slots. The board's « Caler le call » on a
--      participation without a deal: the direction only (the owner transmits).
--   2. Deal memo: sent by the negotiator (« Transmission des accords »), else by the
--      project's owner when the deal has no negotiator; the direction may always. The
--      project's owner is told when the accord is validated (« place au contrat »),
--      unless she is the memo's sender (its own notification tells her).
--   3. The shoot of a project (projects.shoot_on), the reference of the PDS MIC's
--      retro-planning, and two offsets in days before it (null = the default: the
--      accords 21 days before, the contracts 7). Written by set_project_deal_schedule:
--      the project's owner, the direction, or a creator before the launch (as the
--      cover). read_deal_project_schedules: for the deals' list, even to whoever reads a
--      deal of the project without seeing the project (the business manager).
--   4. deals.due_on: the date the negotiator answers by. transmit_participations: the
--      project's owner (or the direction) hands participations in play to a negotiator
--      with a date and a note: each one's live deal, else a new one, assigned to him;
--      one grouped notification (deals_transmitted, subject = the project) instead of
--      one deal_assigned per deal.
--   5. deals.outcome: how a stopped deal ended (refused, no_answer, withdrawn, other);
--      the reason is required for « other » only. Deals abandoned before keep a null
--      outcome (read as « other »).
--   6. flag_deal_deadlines (the daily cron): a deal's date in two days or past, still
--      before its accord → its negotiator and the project's owner, once a day
--      (deals.due_notified_on); the contracts not all signed from S-1 to the shoot →
--      the project's owner, once a day (the day's notification is the mark: no column
--      on projects, whose updated_at would move every day).

-- 1 ------------------------------------------------------------------------------------------
create or replace function public.can_plan_negotiation_call(p_deal public.deals)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_deal.kind = 'music'
     and p_deal.stage in ('to_contact', 'call_planned', 'negotiation')
     and public.can_write_deal(p_deal.organization_id, p_deal.assignee_person_id);
$$;
revoke execute on function public.can_plan_negotiation_call(public.deals)
  from public, anon, authenticated;

-- As 20261121100101, plus: a negotiator reads his own free slots.
create or replace function public.negotiator_free_slots(
  p_person_id uuid,
  p_from date default null,
  p_to date default null,
  p_minutes integer default 30)
returns table (starts_at timestamptz, ends_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_today date := (now() at time zone 'Europe/Paris')::date;
  v_from date;
  v_to date;
  v_length interval := make_interval(mins => least(greatest(coalesce(p_minutes, 30), 15), 240));
begin
  select m.organization_id into v_org
    from public.memberships m
    join public.accounts a on a.id = m.approved_account_id and a.disabled_at is null
   where m.person_id = p_person_id
     and m.status = 'approved'
     and 'negotiate' = any (public.role_permissions(m.role))
     and (public.has_permission(m.organization_id, 'pilot_projects')
          or public.has_permission(m.organization_id, 'validate')
          or m.person_id = public.auth_person_id())
   limit 1;
  if v_org is null then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  v_from := greatest(coalesce(p_from, v_today), v_today);
  v_to := least(coalesce(p_to, v_from + 61), v_from + 61,
                (v_today + interval '5 years')::date);
  if v_to < v_from then
    return;
  end if;

  return query
  with days as (
    select d::date as day
      from generate_series(v_from, v_to, interval '1 day') as d
     where extract(isodow from d) < 6),
  candidates as (
    select ((days.day + make_time(h, 0, 0)) at time zone 'Europe/Paris') as s
      from days cross join generate_series(10, 18) as h),
  busy as (
    select c.occurred_at as s,
           coalesce(c.ends_at,
                    c.occurred_at + make_interval(mins => coalesce(c.duration_minutes, 30))) as e
      from public.calls c
      left join public.deals d on d.id = c.deal_id
     where c.organization_id = v_org
       and c.occurred_at < ((v_to + 1)::timestamp at time zone 'Europe/Paris')
       and c.occurred_at > ((v_from - 1)::timestamp at time zone 'Europe/Paris')
       and case
             when c.deal_id is not null then d.assignee_person_id = p_person_id
             else c.created_by = p_person_id
                  or exists (select 1 from public.call_attendees ca
                              where ca.call_id = c.id and ca.person_id = p_person_id)
           end)
  select c.s, c.s + v_length
    from candidates c
   where c.s >= now() + interval '1 hour'
     and not exists (select 1 from busy b where b.s < c.s + v_length and b.e > c.s)
   order by c.s;
end;
$$;
revoke execute on function public.negotiator_free_slots(uuid, date, date, integer) from public, anon;
grant execute on function public.negotiator_free_slots(uuid, date, date, integer) to authenticated;

-- As 20261120140101, but a participation without a live deal: the direction only.
create or replace function public.project_participation_deal_states(p_project_id uuid)
returns table (
  participation_id uuid,
  deal_id uuid,
  stage text,
  agreement_status text,
  agreement_validated boolean,
  next_call_at timestamptz,
  last_call_at timestamptz,
  can_plan_call boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select tp.id, d.id, d.stage, d.agreement_status,
         coalesce(d.agreement_status = 'validated', false),
         (select min(c.occurred_at) from public.calls c
           where c.deal_id = d.id and c.status = 'draft'
             and coalesce(c.ends_at, c.occurred_at) > now()),
         (select max(c.occurred_at) from public.calls c
           where c.deal_id = d.id and c.occurred_at <= now()),
         case
           when d.id is not null and d.stage <> 'abandoned'
             then public.can_plan_negotiation_call(d)
           else tp.status not in ('declined', 'withdrawn')
                and pt.status <> 'abandoned'
                and public.has_permission(tp.organization_id, 'validate')
         end
    from public.title_participations tp
    join public.project_titles pt on pt.id = tp.title_id
    left join lateral (
      select x.id from public.deals x
       where x.participation_id = tp.id
       order by (x.stage = 'abandoned'), x.created_at desc
       limit 1) latest on true
    left join public.deals d on d.id = latest.id
   where tp.project_id = p_project_id
     and public.can_see_project(p_project_id);
$$;
revoke execute on function public.project_participation_deal_states(uuid) from public, anon;
grant execute on function public.project_participation_deal_states(uuid) to authenticated;

-- 2 ------------------------------------------------------------------------------------------
-- Who sends a deal's validated memo: its negotiator, else the owner of its project (still
-- piloting projects), else nobody named (the direction may always).
create or replace function public.deal_memo_sender(p_deal public.deals)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    p_deal.assignee_person_id,
    (select p.owner_person_id from public.projects p
      where p.id = p_deal.project_id and p.owner_person_id is not null
        and public.person_has_permission(p.organization_id, p.owner_person_id, 'pilot_projects')));
$$;
revoke execute on function public.deal_memo_sender(public.deals) from public, anon, authenticated;

-- The direction, or the sender: the negotiator who writes the deal, else (no
-- negotiator) the project's owner.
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
          and (public.can_write_deal(p_deal.organization_id, p_deal.assignee_person_id)
               or (p_deal.assignee_person_id is null and p_deal.project_id is not null
                   and public.is_project_owner(p_deal.project_id))));
$$;
revoke execute on function public.can_send_deal_memo(public.deals) from public, anon, authenticated;

-- The project's owner is told of the accord validated, by the memo too, unless she
-- sends the memo (deal_memo_events_notify tells her) or negotiates the deal.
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
              and new.detail ->> 'agreement' = 'validated')) then
    return null;
  end if;
  select * into v from public.deals where id = new.deal_id;
  if not found or v.project_id is null then
    return null;
  end if;
  select p.owner_person_id into v_owner from public.projects p where p.id = v.project_id;
  if v_owner is not distinct from v.assignee_person_id
     or (new.detail ? 'memo' and v_owner is not distinct from public.deal_memo_sender(v)) then
    return null;
  end if;
  perform public.notify(v.organization_id, v_owner, 'deal_agreement_validated',
                        v.project_id, v.id);
  return null;
end;
$$;

-- 3 ------------------------------------------------------------------------------------------
alter table public.projects
  add column shoot_on date,
  add column deals_due_offset_days integer,
  add column contracts_due_offset_days integer,
  add constraint projects_deals_due_offset_range
    check (deals_due_offset_days is null or deals_due_offset_days between 0 and 365),
  add constraint projects_contracts_due_offset_range
    check (contracts_due_offset_days is null or contracts_due_offset_days between 0 and 365),
  -- The accords come before the contracts.
  add constraint projects_deal_offsets_order
    check (coalesce(deals_due_offset_days, 21) > coalesce(contracts_due_offset_days, 7));

comment on column public.projects.shoot_on is
  'The shoot of the project (PDS MIC, Ibé 02/12/2026): the reference of its retro-planning (transmission S-4, accords S-3, contracts S-1). Written by set_project_deal_schedule.';
comment on column public.projects.deals_due_offset_days is
  'Days before shoot_on the accords are due; null = 21 (S-3). Computed dates are code (lib/projects/deal-schedule.ts).';
comment on column public.projects.contracts_due_offset_days is
  'Days before shoot_on the contracts are signed; null = 7 (S-1).';

create or replace function public.can_set_project_deal_schedule(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.projects p
     where p.id = p_project_id
       and p.archived_at is null
       and (public.is_project_owner(p.id)
            or (public.has_permission(p.organization_id, 'validate')
                and public.can_see_project(p.id))
            or (not public.is_project_launched(p.id)
                and public.has_permission(p.organization_id, 'create_projects')
                and public.can_see_project_row(p.organization_id, p.id, p.owner_person_id))));
$$;
revoke execute on function public.can_set_project_deal_schedule(uuid) from public, anon;
grant execute on function public.can_set_project_deal_schedule(uuid) to authenticated;

-- The shoot and the two offsets (null = the default). Without a shoot, no offset.
create or replace function public.set_project_deal_schedule(
  p_project_id uuid,
  p_shoot_on date,
  p_deals_due_offset_days integer default null,
  p_contracts_due_offset_days integer default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.can_set_project_deal_schedule(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_shoot_on is null and (p_deals_due_offset_days is not null
                             or p_contracts_due_offset_days is not null) then
    raise exception 'shoot_required' using errcode = '22023';
  end if;
  if coalesce(p_deals_due_offset_days, 21) <= coalesce(p_contracts_due_offset_days, 7)
     or p_deals_due_offset_days not between 0 and 365
     or p_contracts_due_offset_days not between 0 and 365 then
    raise exception 'schedule_order' using errcode = '22023';
  end if;
  update public.projects
     set shoot_on = p_shoot_on,
         deals_due_offset_days = p_deals_due_offset_days,
         contracts_due_offset_days = p_contracts_due_offset_days
   where id = p_project_id;
end;
$$;
revoke execute on function public.set_project_deal_schedule(uuid, date, integer, integer)
  from public, anon;
grant execute on function public.set_project_deal_schedule(uuid, date, integer, integer)
  to authenticated;

-- The schedule of the projects of a deals' list: whoever sees the project, or reads one
-- of its deals (the business manager sees no project).
create or replace function public.read_deal_project_schedules(p_project_ids uuid[])
returns table (
  project_id uuid,
  shoot_on date,
  deals_due_offset_days integer,
  contracts_due_offset_days integer)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.shoot_on, p.deals_due_offset_days, p.contracts_due_offset_days
    from public.projects p
   where p.id = any (p_project_ids)
     and (public.can_see_project(p.id)
          or exists (select 1 from public.deals d
                      where d.project_id = p.id
                        and public.can_read_deal(d.organization_id, d.assignee_person_id,
                                                 d.project_id)));
$$;
revoke execute on function public.read_deal_project_schedules(uuid[]) from public, anon;
grant execute on function public.read_deal_project_schedules(uuid[]) to authenticated;

-- 4 ------------------------------------------------------------------------------------------
alter table public.deals
  add column due_on date,
  -- The day the daily job told its date (due soon or past): once a day.
  add column due_notified_on date;

comment on column public.deals.due_on is
  'The date the negotiator answers by (transmit_participations, PDS MIC 02/12/2026); told by flag_deal_deadlines.';

select public.add_deal_event_kinds(array['transmitted']);
select public.add_notification_kinds(array['deals_transmitted', 'deal_due_soon', 'deal_overdue',
                                           'project_contracts_due']);

-- As 20261122110101, but an assignment made by a transmission is told once for all its
-- deals (deals_transmitted), never one deal_assigned each.
create or replace function public.deal_events_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_director uuid;
begin
  select * into v from public.deals where id = new.deal_id;
  if not found then
    return null;
  end if;
  if new.kind = 'assigned' and (new.detail ->> 'assignee') is not null then
    if not new.detail ? 'transmitted' then
      perform public.notify(v.organization_id, (new.detail ->> 'assignee')::uuid,
                            'deal_assigned', v.project_id, v.id);
    end if;
  elsif new.detail ? 'memo' then
    return null;
  elsif new.kind = 'stage' and new.to_stage = 'agreement'
        and new.detail ->> 'agreement' = 'pending' then
    for v_director in select public.deal_directors(v.organization_id) loop
      perform public.notify(v.organization_id, v_director, 'deal_agreement_proposed',
                            v.project_id, v.id);
    end loop;
  elsif new.kind in ('agreement_validated', 'agreement_refused') then
    perform public.notify(v.organization_id, v.assignee_person_id,
                          'deal_' || new.kind, v.project_id, v.id);
  end if;
  return null;
end;
$$;

-- « Transmettre au business manager »: the project's owner or the direction; each
-- participation in play of the project; its live deal, else a new one (create_deal's
-- rules); given to the negotiator with the date he answers by; the note in each journal.
-- Returns the number of deals transmitted.
create or replace function public.transmit_participations(
  p_project_id uuid,
  p_participation_ids uuid[],
  p_assignee uuid,
  p_due_on date,
  p_note text default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_note text := public.clean_deal_text(p_note, 2000);
  v_part public.title_participations%rowtype;
  v public.deals%rowtype;
  v_deal uuid;
  v_id uuid;
  v_count integer := 0;
begin
  select p.organization_id into v_org from public.projects p
   where p.id = p_project_id and p.archived_at is null;
  if v_org is null or not public.can_see_project(p_project_id) then
    raise exception 'project_not_found' using errcode = 'P0002';
  end if;
  if not (public.is_project_owner(p_project_id)
          or public.has_permission(v_org, 'validate')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_participation_ids is null or cardinality(p_participation_ids) = 0
     or cardinality(p_participation_ids) > 200 then
    raise exception 'participations_required' using errcode = '22023';
  end if;
  if p_assignee is null then
    raise exception 'negotiator_required' using errcode = '22023';
  end if;
  perform public.check_deal_assignee(v_org, p_assignee);
  if p_due_on is null then
    raise exception 'due_on_required' using errcode = '22023';
  end if;
  if p_due_on < public.paris_today() then
    raise exception 'due_on_past' using errcode = '22023';
  end if;

  foreach v_id in array (select array_agg(distinct x) from unnest(p_participation_ids) as x) loop
    select * into v_part from public.title_participations
     where id = v_id and project_id = p_project_id;
    if not found then
      raise exception 'participation_not_found' using errcode = 'P0002';
    end if;
    if v_part.status in ('declined', 'withdrawn')
       or exists (select 1 from public.project_titles pt
                   where pt.id = v_part.title_id and pt.status = 'abandoned') then
      raise exception 'participation_not_in_play' using errcode = 'P0001';
    end if;

    select d.id into v_deal from public.deals d
     where d.participation_id = v_id and d.stage <> 'abandoned';
    if v_deal is null then
      v_deal := public.create_deal(p_participation_id => v_id);
    end if;
    select * into v from public.deals where id = v_deal for update;
    if v.stage = 'signed' then
      raise exception 'deal_closed' using errcode = 'P0001';
    end if;

    if v.assignee_person_id is distinct from p_assignee then
      update public.deals set assignee_person_id = p_assignee
       where id = v.id returning * into v;
      perform public.log_deal_event(v, 'assigned', null, null, null,
        jsonb_build_object('assignee', p_assignee, 'transmitted', true));
    end if;
    update public.deals set due_on = p_due_on, due_notified_on = null
     where id = v.id returning * into v;
    perform public.log_deal_event(v, 'transmitted', null, null, v_note,
      jsonb_build_object('assignee', p_assignee, 'due_on', p_due_on));
    v_count := v_count + 1;
  end loop;

  perform public.notify(v_org, p_assignee, 'deals_transmitted', p_project_id, p_project_id);
  return v_count;
end;
$$;
revoke execute on function public.transmit_participations(uuid, uuid[], uuid, date, text)
  from public, anon;
grant execute on function public.transmit_participations(uuid, uuid[], uuid, date, text)
  to authenticated;

-- 5 ------------------------------------------------------------------------------------------
alter table public.deals
  add column outcome text,
  add constraint deals_outcome_check
    check (outcome is null or outcome in ('refused', 'no_answer', 'withdrawn', 'other')),
  drop constraint deals_abandon_check,
  -- Abandoned: an outcome that speaks for itself, or a reason (« other », and every
  -- deal abandoned before 04/12/2026); open: neither.
  add constraint deals_abandon_check
    check (case when stage = 'abandoned'
                then abandon_reason is not null
                     or outcome in ('refused', 'no_answer', 'withdrawn')
                else abandon_reason is null and outcome is null
           end);

comment on column public.deals.outcome is
  'How an abandoned deal ended: refused, no_answer, withdrawn (retiré du projet), other (its reason required); null on a deal abandoned before 04/12/2026 (read as other).';

drop function public.abandon_deal(uuid, text);

-- « Arrêter le deal »: the direction or the assignee; the outcome, and a reason for
-- « other » (no outcome = « other », as before).
create function public.abandon_deal(
  p_deal_id uuid,
  p_reason text default null,
  p_outcome text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_from text;
  v_reason text := public.clean_deal_text(p_reason, 2000);
  v_outcome text := coalesce(p_outcome, 'other');
begin
  v := public.lock_deal_for_write(p_deal_id);
  if v_outcome not in ('refused', 'no_answer', 'withdrawn', 'other') then
    raise exception 'invalid_outcome' using errcode = '22023';
  end if;
  if v_outcome = 'other' and v_reason is null then
    raise exception 'reason_required' using errcode = '22023';
  end if;
  v_from := v.stage;
  update public.deals
     set stage = 'abandoned',
         outcome = v_outcome,
         abandon_reason = v_reason,
         abandoned_by = public.auth_person_id(),
         abandoned_at = now(),
         stage_changed_by = public.auth_person_id(),
         stage_changed_at = now()
   where id = p_deal_id returning * into v;
  perform public.log_deal_event(v, 'abandoned', v_from, 'abandoned', v_reason,
    jsonb_build_object('outcome', v_outcome));
end;
$$;
revoke execute on function public.abandon_deal(uuid, text, text) from public, anon;
grant execute on function public.abandon_deal(uuid, text, text) to authenticated;

-- 6 ------------------------------------------------------------------------------------------
create or replace function public.flag_deal_deadlines()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := public.paris_today();
  v_deals integer;
  v_projects integer;
begin
  -- A deal's date in two days or past, before its accord: its negotiator and the
  -- project's owner, once a day.
  with due as (
    update public.deals d
       set due_notified_on = v_today
     where d.due_on is not null
       and d.due_on <= v_today + 2
       and d.stage in ('to_contact', 'call_planned', 'negotiation')
       and d.due_notified_on is distinct from v_today
    returning d.id, d.organization_id, d.project_id, d.assignee_person_id,
              case when d.due_on < v_today then 'deal_overdue' else 'deal_due_soon' end as kind),
  told as (
    insert into public.notifications
      (organization_id, recipient_person_id, actor_person_id, kind, project_id, subject_id)
    select distinct due.organization_id, r.person_id, null::uuid, due.kind, due.project_id, due.id
      from due
      cross join lateral (
        select due.assignee_person_id as person_id
        union
        select p.owner_person_id from public.projects p where p.id = due.project_id) r
     where r.person_id is not null
    returning 1)
  select count(*)::integer into v_deals from told;

  -- The contracts not all signed from S-1 to the shoot: the project's owner, once a day.
  with due as (
    select p.id, p.organization_id, p.owner_person_id
      from public.projects p
     where p.shoot_on is not null
       and p.archived_at is null
       and p.owner_person_id is not null
       and v_today between p.shoot_on - coalesce(p.contracts_due_offset_days, 7) and p.shoot_on
       and exists (select 1 from public.deals d
                    where d.project_id = p.id
                      and d.stage in ('to_contact', 'call_planned', 'negotiation', 'agreement',
                                      'contracting'))
       and not exists (select 1 from public.notifications n
                        where n.kind = 'project_contracts_due'
                          and n.project_id = p.id
                          and n.recipient_person_id = p.owner_person_id
                          and (n.created_at at time zone 'Europe/Paris')::date = v_today)),
  told as (
    insert into public.notifications
      (organization_id, recipient_person_id, actor_person_id, kind, project_id, subject_id)
    select due.organization_id, due.owner_person_id, null, 'project_contracts_due', due.id, due.id
      from due
    returning 1)
  select count(*)::integer into v_projects from told;

  return v_deals + v_projects;
end;
$$;
revoke execute on function public.flag_deal_deadlines() from public, anon, authenticated;
grant execute on function public.flag_deal_deadlines() to service_role;
