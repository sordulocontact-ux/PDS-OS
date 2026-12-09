-- Business module: the negotiation objective (lot 1 of Ibé's deal journey,
-- réunion avec Ibé du 30/11/2026, « Deals (Business) »; proto
-- docs/protos/deals-parcours.html, version v5 « splits » validated by Sacha
-- on 01/12/2026). Before the negotiation call, the project's owner (or the
-- direction) writes what the business manager is to obtain: PDS's share of
-- the master as a range (« au moins » / « viser »), maybe other parties of
-- the Réseau with their own range (the deal's artist keeps the rest: computed
-- by the code, never stored), the advance or fee (none, or at most an
-- amount excl. tax), the credits and why. The direction validates it; the
-- negotiator sees it once validated, during the call.
--
--   1. deal_objectives: one row per VERSION of a deal's objective, numbered,
--      never rewritten (a decision is replaced, it is not erased: VISION-UX
--      rule 14). Status pending (à valider), validated, changes_requested
--      (a reason, signed), replaced (a pending version superseded by a newer
--      one). The latest version is the deal's objective; the latest
--      validated one is the one in force (the negotiator's).
--   2. deal_objective_parties: the other parties of a version, a contact of
--      the Réseau each (never a free name), with their range.
--   3. Shares in ten-thousandths of a percent (0..1 000 000), as the deal's
--      terms and the Juridique; the advance in cents excl. tax.
--   4. Who writes (submit_deal_objective): the owner of the deal's project
--      (is_project_owner) or the direction (« validate »), on an open music
--      deal. Written by the owner: pending, the direction is told. Written by
--      the direction: validated at once.
--   5. Who decides (decide_deal_objective): the direction, on the latest
--      version still pending; « Demander une modification » needs a reason.
--   6. Who reads: whoever reads the deal reads its validated versions; the
--      versions not validated (pending, sent back, replaced) only the
--      direction and the project's owner — never the negotiator.
--   7. No write on the tables: functions only. The journal (deal_events) and
--      the notifications (trigger on the journal) follow.
-- The call is NOT blocked in SQL until the objective is validated: the order
-- « objective, then the call » is a journey rule (the owner's « Maintenant »),
-- not a security one (docs/ARCHITECTURE.md § 8 quaterdecies).

-- 1. The versions ----------------------------------------------------------------------------

create table public.deal_objectives (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  deal_id uuid not null,
  number integer not null,
  status text not null,
  -- PDS's share of the master, a range, in ten-thousandths of a percent.
  pds_min integer not null,
  pds_max integer not null,
  -- The advance or fee at most, excl. tax, in cents; null: no advance.
  advance_max_cents bigint,
  credits text,
  why text,
  written_by uuid references public.people (id),
  written_at timestamptz not null default now(),
  decided_by uuid references public.people (id),
  decided_at timestamptz,
  changes_reason text,
  constraint deal_objectives_id_org_key unique (id, organization_id),
  constraint deal_objectives_number_key unique (deal_id, number),
  constraint deal_objectives_status_check
    check (status in ('pending', 'validated', 'changes_requested', 'replaced')),
  constraint deal_objectives_range_check
    check (0 <= pds_min and pds_min <= pds_max and pds_max <= 1000000),
  constraint deal_objectives_advance_check
    check (advance_max_cents is null or advance_max_cents > 0),
  constraint deal_objectives_text_check
    check ((credits is null or char_length(credits) <= 500)
           and (why is null or char_length(why) <= 2000)
           and (changes_reason is null or char_length(changes_reason) <= 2000)),
  constraint deal_objectives_decision_check
    check ((status in ('validated', 'changes_requested')) = (decided_at is not null)),
  constraint deal_objectives_reason_check
    check ((status = 'changes_requested') = (changes_reason is not null)),
  constraint deal_objectives_deal_same_org
    foreign key (deal_id, organization_id) references public.deals (id, organization_id)
    on delete cascade
);
create index deal_objectives_deal_idx on public.deal_objectives (deal_id, number desc);

comment on table public.deal_objectives is
  'Business module: the negotiation objective of a deal, one row per version (submit_deal_objective, decide_deal_objective only). Shares in ten-thousandths of a percent; the artist''s rest is computed, never stored.';

create table public.deal_objective_parties (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  objective_id uuid not null,
  contact_id uuid not null,
  position smallint not null,
  share_min integer not null,
  share_max integer not null,
  constraint deal_objective_parties_contact_key unique (objective_id, contact_id),
  constraint deal_objective_parties_range_check
    check (0 <= share_min and share_min <= share_max and share_max <= 1000000),
  constraint deal_objective_parties_objective_same_org
    foreign key (objective_id, organization_id)
    references public.deal_objectives (id, organization_id) on delete cascade,
  -- A contact still named by an objective is not deleted (contact_in_use).
  constraint deal_objective_parties_contact_same_org
    foreign key (contact_id, organization_id)
    references public.network_contacts (id, organization_id)
);
create index deal_objective_parties_objective_idx
  on public.deal_objective_parties (objective_id, position);
create index deal_objective_parties_contact_idx on public.deal_objective_parties (contact_id);

comment on table public.deal_objective_parties is
  'Business module: the other parties of a version of a deal''s negotiation objective (a Réseau contact each), with their range.';

-- 2. Who writes, who reads -------------------------------------------------------------------

-- The objective's writers: the direction, or the owner of the deal's
-- project (who reads the deal without writing it).
create or replace function public.can_write_deal_objective(p_org uuid, p_project uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_permission(p_org, 'validate')
      or (p_project is not null and public.is_project_owner(p_project));
$$;
revoke execute on function public.can_write_deal_objective(uuid, uuid) from public, anon;
grant execute on function public.can_write_deal_objective(uuid, uuid) to authenticated;

alter table public.deal_objectives enable row level security;
alter table public.deal_objectives force row level security;
revoke all on table public.deal_objectives from anon, authenticated;
grant select on table public.deal_objectives to authenticated;
-- Whoever reads the deal (the deals policy applies in the subquery) reads
-- its validated versions; the others, its writers only.
create policy deal_objectives_select on public.deal_objectives
  for select to authenticated
  using (exists (
    select 1 from public.deals d
     where d.id = deal_id
       and (status = 'validated'
            or public.can_write_deal_objective(d.organization_id, d.project_id))));

alter table public.deal_objective_parties enable row level security;
alter table public.deal_objective_parties force row level security;
revoke all on table public.deal_objective_parties from anon, authenticated;
grant select on table public.deal_objective_parties to authenticated;
create policy deal_objective_parties_select on public.deal_objective_parties
  for select to authenticated
  using (exists (select 1 from public.deal_objectives o where o.id = objective_id));

-- 3. The gestures ----------------------------------------------------------------------------

select public.add_deal_event_kinds(array['objective_submitted', 'objective_validated',
  'objective_changes_requested']);

-- The deal, locked, for a gesture on its objective: « deal_not_found » to
-- whoever does not read it, « forbidden » to a reader who may not write its
-- objective (the negotiator), « deal_closed » once signed or abandoned,
-- « objective_music_only » outside a music deal (the master's share).
create or replace function public.lock_deal_for_objective(p_deal_id uuid, p_decide boolean)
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
  if (p_decide and not public.has_permission(v.organization_id, 'validate'))
     or (not p_decide and not public.can_write_deal_objective(v.organization_id, v.project_id)) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v.stage in ('signed', 'abandoned') then
    raise exception 'deal_closed' using errcode = 'P0001';
  end if;
  if v.kind <> 'music' then
    raise exception 'objective_music_only' using errcode = '22023';
  end if;
  return v;
end;
$$;
revoke execute on function public.lock_deal_for_objective(uuid, boolean) from public, anon, authenticated;

-- A share of the objective, read from its JSON: an integer from 0 to
-- 1 000 000 (ten-thousandths of a percent), else « objective_range_invalid ».
create or replace function public.objective_share(p jsonb, p_key text)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v numeric;
begin
  if p is null or jsonb_typeof(p -> p_key) is distinct from 'number' then
    raise exception 'objective_range_invalid' using errcode = '22023';
  end if;
  v := (p ->> p_key)::numeric;
  if v <> trunc(v) or v < 0 or v > 1000000 then
    raise exception 'objective_range_invalid' using errcode = '22023';
  end if;
  return v::integer;
end;
$$;
revoke execute on function public.objective_share(jsonb, text) from public, anon, authenticated;

-- « Envoyer l'objectif à la direction » (the project's owner) or « Valider
-- l'objectif » (the direction writing it): a new version of the deal's
-- objective. `p_objective`:
--   { "pds_min": 500000, "pds_max": 700000,
--     "parties": [{ "contact_id": "…", "min": 100000, "max": 200000 }],
--     "advance_max_cents": null | 150000, "credits": "…", "why": "…" }
-- Each range filled, 0 ≤ min ≤ max ≤ 100 %; a party once only, a contact of
-- the organization not archived; the minimums together at most 100 %. A
-- version still pending is replaced. Returns the version's id.
create or replace function public.submit_deal_objective(p_deal_id uuid, p_objective jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_min integer;
  v_max integer;
  v_parties jsonb := coalesce(p_objective -> 'parties', '[]'::jsonb);
  v_advance jsonb := p_objective -> 'advance_max_cents';
  v_advance_cents bigint;
  v_credits text;
  v_why text;
  v_director boolean;
  v_number integer;
  v_id uuid;
  v_party jsonb;
  v_contact uuid;
  v_pmin integer;
  v_pmax integer;
  v_sum integer := 0;
  v_seen uuid[] := '{}';
  v_position integer := 0;
begin
  v := public.lock_deal_for_objective(p_deal_id, false);
  v_min := public.objective_share(p_objective, 'pds_min');
  v_max := public.objective_share(p_objective, 'pds_max');
  v_credits := public.clean_deal_text(p_objective ->> 'credits', 500);
  v_why := public.clean_deal_text(p_objective ->> 'why', 2000);
  if v_min > v_max then
    raise exception 'objective_range_invalid' using errcode = '22023';
  end if;
  v_sum := v_min;
  if jsonb_typeof(v_parties) <> 'array' then
    raise exception 'objective_range_invalid' using errcode = '22023';
  end if;
  if jsonb_array_length(v_parties) > 10 then
    raise exception 'objective_too_many_parties' using errcode = '22023';
  end if;
  for v_party in select value from jsonb_array_elements(v_parties) loop
    begin
      v_contact := (v_party ->> 'contact_id')::uuid;
    exception when invalid_text_representation then
      v_contact := null;
    end;
    if v_contact is null or not exists (
         select 1 from public.network_contacts c
          where c.id = v_contact and c.organization_id = v.organization_id
            and c.archived_at is null) then
      raise exception 'objective_party_not_found' using errcode = '22023';
    end if;
    if v_contact = any (v_seen) then
      raise exception 'objective_party_twice' using errcode = '22023';
    end if;
    v_seen := v_seen || v_contact;
    v_pmin := public.objective_share(v_party, 'min');
    v_pmax := public.objective_share(v_party, 'max');
    if v_pmin > v_pmax then
      raise exception 'objective_range_invalid' using errcode = '22023';
    end if;
    v_sum := v_sum + v_pmin;
  end loop;
  if v_sum > 1000000 then
    raise exception 'objective_over_full' using errcode = '22023';
  end if;
  if v_advance is not null and jsonb_typeof(v_advance) <> 'null' then
    if jsonb_typeof(v_advance) <> 'number'
       or (v_advance #>> '{}')::numeric <> trunc((v_advance #>> '{}')::numeric)
       or (v_advance #>> '{}')::numeric < 1
       or (v_advance #>> '{}')::numeric > 100000000000 then
      raise exception 'objective_advance_invalid' using errcode = '22023';
    end if;
    v_advance_cents := (v_advance #>> '{}')::bigint;
  end if;

  v_director := public.has_permission(v.organization_id, 'validate');
  update public.deal_objectives set status = 'replaced'
   where deal_id = v.id and status = 'pending';
  select coalesce(max(number), 0) + 1 into v_number
    from public.deal_objectives where deal_id = v.id;
  insert into public.deal_objectives
    (organization_id, deal_id, number, status, pds_min, pds_max, advance_max_cents,
     credits, why, written_by, decided_by, decided_at)
  values (v.organization_id, v.id, v_number,
          case when v_director then 'validated' else 'pending' end,
          v_min, v_max, v_advance_cents, v_credits, v_why, public.auth_person_id(),
          case when v_director then public.auth_person_id() end,
          case when v_director then now() end)
  returning id into v_id;
  for v_party in select value from jsonb_array_elements(v_parties) loop
    v_position := v_position + 1;
    insert into public.deal_objective_parties
      (organization_id, objective_id, contact_id, position, share_min, share_max)
    values (v.organization_id, v_id, (v_party ->> 'contact_id')::uuid, v_position,
            public.objective_share(v_party, 'min'), public.objective_share(v_party, 'max'));
  end loop;
  perform public.log_deal_event(v,
    case when v_director then 'objective_validated' else 'objective_submitted' end,
    null, null, null,
    jsonb_build_object('objective', v_id, 'number', v_number, 'direct', v_director));
  return v_id;
end;
$$;
revoke execute on function public.submit_deal_objective(uuid, jsonb) from public, anon;
grant execute on function public.submit_deal_objective(uuid, jsonb) to authenticated;

-- « Valider l'objectif » / « Demander une modification » (the direction), on
-- the latest version still pending; a modification needs a written reason,
-- which comes back signed at the head of the writer's form.
create or replace function public.decide_deal_objective(
  p_deal_id uuid,
  p_approve boolean,
  p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_obj public.deal_objectives%rowtype;
  v_reason text;
begin
  v := public.lock_deal_for_objective(p_deal_id, true);
  v_reason := public.clean_deal_text(p_reason, 2000);
  select * into v_obj from public.deal_objectives
   where deal_id = v.id order by number desc limit 1 for update;
  if not found or v_obj.status <> 'pending' then
    raise exception 'objective_not_pending' using errcode = 'P0001';
  end if;
  if coalesce(p_approve, false) then
    update public.deal_objectives
       set status = 'validated', decided_by = public.auth_person_id(), decided_at = now()
     where id = v_obj.id;
    perform public.log_deal_event(v, 'objective_validated', null, null, null,
      jsonb_build_object('objective', v_obj.id, 'number', v_obj.number, 'direct', false));
  else
    if v_reason is null then
      raise exception 'reason_required' using errcode = '22023';
    end if;
    update public.deal_objectives
       set status = 'changes_requested', changes_reason = v_reason,
           decided_by = public.auth_person_id(), decided_at = now()
     where id = v_obj.id;
    perform public.log_deal_event(v, 'objective_changes_requested', null, null, v_reason,
      jsonb_build_object('objective', v_obj.id, 'number', v_obj.number));
  end if;
end;
$$;
revoke execute on function public.decide_deal_objective(uuid, boolean, text) from public, anon;
grant execute on function public.decide_deal_objective(uuid, boolean, text) to authenticated;

-- 4. The notifications -----------------------------------------------------------------------
--   deal_objective_submitted          sent to validate        → the direction
--   deal_objective_validated          validated               → its writer, the negotiator
--   deal_objective_changes_requested  sent back, a reason     → its writer
-- (notify() never tells the actor himself.)

select public.add_notification_kinds(array['deal_objective_submitted',
  'deal_objective_validated', 'deal_objective_changes_requested']);

create or replace function public.deal_objective_events_notify()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_writer uuid;
  v_person uuid;
begin
  if new.kind not in ('objective_submitted', 'objective_validated',
                      'objective_changes_requested') then
    return null;
  end if;
  select * into v from public.deals where id = new.deal_id;
  if not found then
    return null;
  end if;
  select o.written_by into v_writer
    from public.deal_objectives o where o.id = (new.detail ->> 'objective')::uuid;
  for v_person in
    select distinct x from (
      select public.deal_directors(v.organization_id) as x
       where new.kind = 'objective_submitted'
      union all
      select v_writer where new.kind in ('objective_validated', 'objective_changes_requested')
      union all
      select v.assignee_person_id where new.kind = 'objective_validated'
    ) people
     where x is not null
  loop
    perform public.notify(v.organization_id, v_person, 'deal_' || new.kind, v.project_id, v.id);
  end loop;
  return null;
end;
$$;
revoke execute on function public.deal_objective_events_notify() from public, anon, authenticated;

create trigger z_notify_objective after insert on public.deal_events
  for each row execute function public.deal_objective_events_notify();
