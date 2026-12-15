-- Deals automatiques d'un PDS MIC (réunion avec Ibé du 09/12/2026, D8 et D9 ; décisions de
-- Sacha du 11/12/2026, ticket .tickets/2026-12-11-reunion-ibe-09-12). Ibé: « le plus simple,
-- ce serait de l'automatiser », « dès qu'un artiste est ajouté, il rentre dans la machine ».
--
--   1. The business manager of an organization (organization_business_manager): the one
--      approved, active member at the position « business_manager »; none, or several:
--      nobody (the deal waits for its negotiator, given by the project's owner or the
--      direction, as « Changer » on the deal always did).
--   2. open_participation_deal (internal): a participation in play (neither declined nor
--      withdrawn, its title not abandoned, its artist not archived, in a collective not
--      archived) without a live deal gets one: « À contacter » (« En négociation » when the
--      artist already accepted, Ibé 12/11/2026, as create_deal), given to the business
--      manager, due at the project's accords date (shoot - deals_due_offset_days, S-3 by
--      default; none without a shoot). Never two live deals (deals_open_participation_key).
--      The negotiator is told once per transaction and project (deals_transmitted, the
--      grouped notification of 20261204100101): a project created with ten guests is one
--      notification, never ten.
--   3. When it runs, whatever the path (rights are those of the gesture that adds the
--      artist: add_title_participation, create_collective_project, a list of the Réseau):
--      - a participation added (trigger z_open_deal);
--      - a participation back in play (declined or withdrawn → another status), a title
--        reactivated: a new deal (the stopped one stays beside it, as « Ouvrir un nouveau
--        dossier »).
--   4. The artist removed (participation withdrawn, or its title abandoned): its live deal
--      is stopped, outcome « Retiré du projet » (withdrawn); declined (the artist said no):
--      outcome « Refusé ». A signed deal never moves (deal_closed): the removal then
--      behaves as before. deal_follows_participation keeps « confirmed → En négociation ».
--   5. The accords date follows the shoot: a deal before its accord whose date is the
--      project's former accords date (or none) takes the new one when the shoot or its
--      offset changes (set_project_deal_schedule); a date chosen by hand stays.
--   6. transmit_participations stays the engine of « Modifier les deals » (the button
--      « Transmettre au business manager » left the screen): same rights and checks; the
--      negotiator is told only when a deal changes hands, once.
--   7. create_deal on a participation that has its live deal takes it back (given to the
--      negotiator named, its next action written) instead of refusing: every participation
--      in play has its deal from now on (« Nouveau deal », « Caler le call », a former
--      caller). A signed deal: still « deal_exists ».
--   8. No contract before the accord, « ni préparé ni envoyé » (Sacha 11/12/2026): drafting
--      was already refused (generate_legal_contract, b_agreement_before_contract,
--      20261121210101); sending for signature is now refused too while the accord of the
--      person's participation is not validated (a deal sent back to negotiation after its
--      contract was drafted): « agreement_not_validated », the titles in DETAIL.
--   9. Catch-up: every participation in play of a collective without any deal (neither live
--      nor stopped: a deal stopped by its negotiator is never reopened here) and without a
--      contract gets one, without notification.
-- No table added: delete_project_row and project_live unchanged.

-- 1 ------------------------------------------------------------------------------------------
create or replace function public.organization_business_manager(p_org uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select case when count(*) = 1 then (array_agg(m.person_id))[1] end
    from public.memberships m
    join public.accounts a on a.id = m.approved_account_id and a.disabled_at is null
   where m.organization_id = p_org
     and m.status = 'approved'
     and m.role = 'business_manager';
$$;
revoke execute on function public.organization_business_manager(uuid) from public, anon, authenticated;

comment on function public.organization_business_manager(uuid) is
  'The business manager deals of a collective go to (12/12/2026): the one approved active member at that position; null with none or several (the deal waits for its negotiator).';

-- The accords date of a project: the shoot minus its offset (S-3 by default), null without
-- a shoot. Same rule as lib/projects/deal-schedule.ts (dealsDueOn).
create or replace function public.project_deals_due_on(p_shoot_on date, p_offset_days integer)
returns date
language sql
immutable
set search_path = ''
as $$
  select p_shoot_on - coalesce(p_offset_days, 21);
$$;
revoke execute on function public.project_deals_due_on(date, integer) from public, anon, authenticated;

-- deals_transmitted, once per transaction, recipient and project: the adds of one gesture
-- are one notification (now() is the transaction's start).
create or replace function public.notify_deals_transmitted(
  p_org uuid, p_recipient uuid, p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_recipient is null
     or exists (select 1 from public.notifications n
                 where n.recipient_person_id = p_recipient
                   and n.kind = 'deals_transmitted'
                   and n.project_id = p_project_id
                   and n.created_at = now()) then
    return;
  end if;
  perform public.notify(p_org, p_recipient, 'deals_transmitted', p_project_id, p_project_id);
end;
$$;
revoke execute on function public.notify_deals_transmitted(uuid, uuid, uuid)
  from public, anon, authenticated;

-- 2 ------------------------------------------------------------------------------------------
-- Internal: the live deal of a participation in play that has none. p_assignee: given by
-- the caller (transmit_participations, already checked), else the business manager.
-- Returns the deal opened, null when none is (out of play, or already one).
create or replace function public.open_participation_deal(
  p_participation_id uuid,
  p_assignee uuid default null,
  p_notify boolean default true)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_part public.title_participations%rowtype;
  v_project public.projects%rowtype;
  v public.deals%rowtype;
  v_assignee uuid;
  v_stage text;
begin
  select * into v_part from public.title_participations where id = p_participation_id;
  if not found or v_part.status in ('declined', 'withdrawn') then
    return null;
  end if;
  select * into v_project from public.projects where id = v_part.project_id;
  if not found or not v_project.collective or v_project.archived_at is not null then
    return null;
  end if;
  if exists (select 1 from public.project_titles pt
              where pt.id = v_part.title_id and pt.status = 'abandoned')
     or not exists (select 1 from public.artists a
                     where a.id = v_part.artist_id and a.archived_at is null)
     or exists (select 1 from public.deals d
                 where d.participation_id = v_part.id and d.stage <> 'abandoned') then
    return null;
  end if;

  v_assignee := coalesce(p_assignee, public.organization_business_manager(v_part.organization_id));
  -- The artist already accepted: the deal starts in negotiation (Ibé 12/11/2026).
  v_stage := case when v_part.status = 'confirmed' then 'negotiation' else 'to_contact' end;
  begin
    insert into public.deals
      (organization_id, kind, stage, participation_id, project_id, artist_id,
       assignee_person_id, due_on, stage_changed_by, created_by)
    values (v_part.organization_id, 'music', v_stage, v_part.id, v_part.project_id,
            v_part.artist_id, v_assignee,
            public.project_deals_due_on(v_project.shoot_on, v_project.deals_due_offset_days),
            public.auth_person_id(), public.auth_person_id())
    returning * into v;
  exception when unique_violation then
    -- Opened meanwhile: never two.
    return null;
  end;

  perform public.log_deal_event(v, 'created', null, v_stage, null,
    jsonb_build_object('automatic', true));
  if v_assignee is not null then
    -- « transmitted »: no deal_assigned per deal (deal_events_notify), the grouped one.
    perform public.log_deal_event(v, 'assigned', null, null, null,
      jsonb_build_object('assignee', v_assignee, 'transmitted', true, 'automatic', true));
    if p_notify then
      perform public.notify_deals_transmitted(v.organization_id, v_assignee, v.project_id);
    end if;
  end if;
  return v.id;
end;
$$;
revoke execute on function public.open_participation_deal(uuid, uuid, boolean)
  from public, anon, authenticated;

comment on function public.open_participation_deal(uuid, uuid, boolean) is
  'Internal (12/12/2026): opens the live deal of a participation in play that has none, « À contacter » (« En négociation » once accepted), given to the business manager (organization_business_manager) unless p_assignee, due at the project''s accords date; one grouped deals_transmitted. Called by the triggers on title_participations and project_titles, transmit_participations and the catch-up.';

-- Internal: the live deal of a participation stopped with an outcome (withdrawn, refused),
-- unless signed. p_cause: what stopped it, in the journal.
create or replace function public.stop_participation_deal(
  p_participation_id uuid,
  p_outcome text,
  p_cause text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_from text;
begin
  for v in
    select * from public.deals
     where participation_id = p_participation_id
       and stage not in ('signed', 'abandoned')
     for update
  loop
    v_from := v.stage;
    update public.deals
       set stage = 'abandoned',
           outcome = p_outcome,
           abandon_reason = null,
           abandoned_by = public.auth_person_id(),
           abandoned_at = now(),
           stage_changed_by = public.auth_person_id(),
           stage_changed_at = now()
     where id = v.id returning * into v;
    perform public.log_deal_event(v, 'abandoned', v_from, 'abandoned', null,
      jsonb_build_object('outcome', p_outcome, 'cause', p_cause));
  end loop;
end;
$$;
revoke execute on function public.stop_participation_deal(uuid, text, text)
  from public, anon, authenticated;

-- 3 ------------------------------------------------------------------------------------------
create or replace function public.title_participations_open_deal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.open_participation_deal(new.id);
  return null;
end;
$$;
revoke execute on function public.title_participations_open_deal() from public, anon, authenticated;
create trigger z_open_deal after insert on public.title_participations
  for each row execute function public.title_participations_open_deal();

-- As 20261112140101 (confirmed → negotiation), plus: out of play, the deal stops (4); back
-- in play, a new one (3).
create or replace function public.deal_follows_participation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
begin
  if new.status is not distinct from old.status then
    return new;
  end if;
  if new.status in ('declined', 'withdrawn') then
    if old.status not in ('declined', 'withdrawn') then
      perform public.stop_participation_deal(new.id,
        case new.status when 'declined' then 'refused' else 'withdrawn' end,
        'participation_' || new.status);
    end if;
    return new;
  end if;
  if old.status in ('declined', 'withdrawn') then
    -- Opened in negotiation when it comes back confirmed.
    perform public.open_participation_deal(new.id);
    return new;
  end if;
  if new.status = 'confirmed' then
    for v in
      select * from public.deals
       where participation_id = new.id and stage in ('to_contact', 'call_planned')
       for update
    loop
      update public.deals
         set stage = 'negotiation', stage_changed_at = now(),
             stage_changed_by = public.auth_person_id()
       where id = v.id;
      perform public.log_deal_event(v, 'stage', v.stage, 'negotiation',
        null, jsonb_build_object('participation', 'confirmed'));
    end loop;
  end if;
  return new;
end;
$$;
revoke execute on function public.deal_follows_participation() from public, anon, authenticated;

-- A title abandoned takes its artists out (their deals stop, « Retiré du projet »);
-- reactivated, they come back in (a new deal each).
create or replace function public.project_titles_follow_deals()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_part uuid;
begin
  if new.status is not distinct from old.status then
    return null;
  end if;
  if new.status = 'abandoned' then
    for v_part in
      select tp.id from public.title_participations tp
       where tp.title_id = new.id and tp.status not in ('declined', 'withdrawn')
    loop
      perform public.stop_participation_deal(v_part, 'withdrawn', 'title_abandoned');
    end loop;
  elsif old.status = 'abandoned' then
    for v_part in
      select tp.id from public.title_participations tp
       where tp.title_id = new.id and tp.status not in ('declined', 'withdrawn')
    loop
      perform public.open_participation_deal(v_part);
    end loop;
  end if;
  return null;
end;
$$;
revoke execute on function public.project_titles_follow_deals() from public, anon, authenticated;
create trigger z_participation_deals after update of status on public.project_titles
  for each row execute function public.project_titles_follow_deals();

-- 5 ------------------------------------------------------------------------------------------
create or replace function public.projects_deals_follow_shoot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old date;
  v_new date;
begin
  v_old := public.project_deals_due_on(old.shoot_on, old.deals_due_offset_days);
  v_new := public.project_deals_due_on(new.shoot_on, new.deals_due_offset_days);
  if v_old is not distinct from v_new then
    return null;
  end if;
  update public.deals d
     set due_on = v_new, due_notified_on = null
   where d.project_id = new.id
     and d.participation_id is not null
     and d.stage in ('to_contact', 'call_planned', 'negotiation')
     and (d.due_on is null or d.due_on = v_old)
     and d.due_on is distinct from v_new;
  return null;
end;
$$;
revoke execute on function public.projects_deals_follow_shoot() from public, anon, authenticated;
create trigger z_deals_follow_shoot after update of shoot_on, deals_due_offset_days
  on public.projects
  for each row execute function public.projects_deals_follow_shoot();

comment on column public.deals.due_on is
  'The date the negotiator answers by: the project''s accords date when the deal is opened (open_participation_deal), following the shoot while unchanged (projects_deals_follow_shoot), or chosen in « Modifier les deals » (transmit_participations); told by flag_deal_deadlines.';

-- 6 ------------------------------------------------------------------------------------------
-- « Modifier les deals » (was « Transmettre au business manager », 20261204100101): the
-- project's owner or the direction; each participation in play of the project; its live
-- deal, else a new one; given to the negotiator with the date he answers by; the note in
-- each journal. The negotiator is told once, and only when a deal changes hands. Returns
-- the number of deals written.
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
  v_handed integer := 0;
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
      v_deal := public.open_participation_deal(v_id, p_assignee, false);
      if v_deal is null then
        -- Its artist archived since: no deal for him (create_deal's rule).
        raise exception 'participation_not_in_play' using errcode = 'P0001';
      end if;
      v_handed := v_handed + 1;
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
      v_handed := v_handed + 1;
    end if;
    update public.deals set due_on = p_due_on, due_notified_on = null
     where id = v.id returning * into v;
    perform public.log_deal_event(v, 'transmitted', null, null, v_note,
      jsonb_build_object('assignee', p_assignee, 'due_on', p_due_on));
    v_count := v_count + 1;
  end loop;

  if v_handed > 0 then
    perform public.notify_deals_transmitted(v_org, p_assignee, p_project_id);
  end if;
  return v_count;
end;
$$;
revoke execute on function public.transmit_participations(uuid, uuid[], uuid, date, text)
  from public, anon;
grant execute on function public.transmit_participations(uuid, uuid[], uuid, date, text)
  to authenticated;

-- 7 ------------------------------------------------------------------------------------------
-- As 20261120100101, plus: a participation's live deal is taken back (given to the
-- negotiator named, its next action written), never refused nor doubled; a signed one is
-- still « deal_exists ».
create or replace function public.create_deal(
  p_participation_id uuid default null,
  p_project_id uuid default null,
  p_artist_id uuid default null,
  p_assignee_person_id uuid default null,
  p_kind text default 'music',
  p_next_action text default null,
  p_next_action_on date default null,
  p_counterpart_contact_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_project uuid := p_project_id;
  v_artist uuid := p_artist_id;
  v_part public.title_participations%rowtype;
  v_next text := public.clean_deal_text(p_next_action, 500);
  v_assignee uuid := p_assignee_person_id;
  v_stage text := 'to_contact';
  v_counterpart_org uuid;
  v public.deals%rowtype;
begin
  if p_kind is null or p_kind not in ('music', 'brand_partnership', 'label') then
    raise exception 'invalid_kind' using errcode = '22023';
  end if;
  if p_kind <> 'music' then
    if p_participation_id is not null then
      raise exception 'participation_music_only' using errcode = '22023';
    end if;
    if p_counterpart_contact_id is null then
      raise exception 'counterpart_required' using errcode = '22023';
    end if;
  end if;

  -- The counterpart: an organization of the Réseau, not archived, that the
  -- reader sees (its policy: a member of its organization).
  if p_counterpart_contact_id is not null then
    select c.organization_id into v_counterpart_org
      from public.network_contacts c
     where c.id = p_counterpart_contact_id
       and c.kind = 'organization'
       and c.archived_at is null
       and public.is_active_member(c.organization_id);
    if v_counterpart_org is null then
      raise exception 'counterpart_not_found' using errcode = 'P0002';
    end if;
  end if;

  if p_participation_id is not null then
    select * into v_part from public.title_participations where id = p_participation_id;
    if not found or not public.can_see_project(v_part.project_id) then
      raise exception 'participation_not_found' using errcode = 'P0002';
    end if;
    if p_project_id is not null and p_project_id <> v_part.project_id then
      raise exception 'participation_other_project' using errcode = '23514';
    end if;
    if p_artist_id is not null and p_artist_id <> v_part.artist_id then
      raise exception 'participation_other_artist' using errcode = '23514';
    end if;
    -- Out of play: declined, withdrawn, or its title abandoned.
    if v_part.status in ('declined', 'withdrawn')
       or exists (select 1 from public.project_titles pt
                   where pt.id = v_part.title_id and pt.status = 'abandoned') then
      raise exception 'participation_not_in_play' using errcode = 'P0001';
    end if;
    v_org := v_part.organization_id;
    v_project := v_part.project_id;
    v_artist := v_part.artist_id;
    -- The artist already accepted: the deal starts in negotiation (Ibé).
    if v_part.status = 'confirmed' then
      v_stage := 'negotiation';
    end if;
  elsif v_project is not null then
    select p.organization_id into v_org from public.projects p where p.id = v_project;
    if v_org is null or not public.can_see_project(v_project) then
      raise exception 'project_not_found' using errcode = 'P0002';
    end if;
    -- A collective's music deal goes through a participation
    -- (20261112130101). A label or brand deal is not an artist's
    -- participation: it may name a collective.
    if p_kind = 'music'
       and exists (select 1 from public.projects p where p.id = v_project and p.collective) then
      if v_artist is not null
         and exists (select 1 from public.title_participations tp
                      join public.project_titles pt on pt.id = tp.title_id
                     where tp.project_id = v_project and tp.artist_id = v_artist
                       and tp.status not in ('declined', 'withdrawn')
                       and pt.status <> 'abandoned') then
        raise exception 'use_participation' using errcode = 'P0001';
      end if;
      raise exception 'collective_needs_participation' using errcode = 'P0001';
    end if;
  elsif v_artist is not null then
    select a.organization_id into v_org from public.artists a where a.id = v_artist;
  elsif v_counterpart_org is not null then
    v_org := v_counterpart_org;
  else
    raise exception 'deal_subject_required' using errcode = '22023';
  end if;

  if v_artist is not null
     and not exists (select 1 from public.artists a
                      where a.id = v_artist and a.archived_at is null
                        and (v_org is null or a.organization_id = v_org)) then
    raise exception 'artist_not_found' using errcode = 'P0002';
  end if;
  if v_org is null then
    raise exception 'artist_not_found' using errcode = 'P0002';
  end if;
  if v_counterpart_org is not null and v_counterpart_org <> v_org then
    raise exception 'counterpart_not_found' using errcode = 'P0002';
  end if;

  if public.has_permission(v_org, 'validate')
     or (v_project is not null and public.is_project_owner(v_project)) then
    null;
  -- The business manager opens a deal without a project (Ibé 12/11/2026):
  -- his own, so he reads it (can_read_deal); a project's or a collective's
  -- music deal is opened by the direction or its manager, then given to him.
  elsif public.has_permission(v_org, 'open_deals') and v_project is null then
    if v_assignee is not null and v_assignee is distinct from public.auth_person_id() then
      raise exception 'assignee_not_self' using errcode = '42501';
    end if;
    v_assignee := public.auth_person_id();
  else
    raise exception 'forbidden' using errcode = '42501';
  end if;
  perform public.check_deal_assignee(v_org, v_assignee);

  -- The participation's live deal, opened when the artist was added (12/12/2026): taken
  -- back, given to the negotiator named (as transmit_participations), never doubled.
  if p_participation_id is not null then
    select * into v from public.deals
     where participation_id = p_participation_id and stage <> 'abandoned'
     for update;
    if found then
      if v.stage = 'signed' then
        raise exception 'deal_exists' using errcode = '23505';
      end if;
      if v_assignee is not null and v_assignee is distinct from v.assignee_person_id then
        update public.deals set assignee_person_id = v_assignee
         where id = v.id returning * into v;
        perform public.log_deal_event(v, 'assigned', null, null, null,
          jsonb_build_object('assignee', v_assignee));
      end if;
      if v_next is not null then
        update public.deals set next_action = v_next, next_action_on = p_next_action_on
         where id = v.id;
      end if;
      return v.id;
    end if;
  end if;

  begin
    insert into public.deals
      (organization_id, kind, stage, participation_id, project_id, artist_id,
       counterpart_contact_id, assignee_person_id, next_action, next_action_on,
       stage_changed_by, created_by)
    values (v_org, p_kind, v_stage, p_participation_id, v_project, v_artist,
            p_counterpart_contact_id, v_assignee, v_next,
            case when v_next is null then null else p_next_action_on end,
            public.auth_person_id(), public.auth_person_id())
    returning * into v;
  exception when unique_violation then
    raise exception 'deal_exists' using errcode = '23505';
  end;

  perform public.log_deal_event(v, 'created', null, v_stage);
  if v_assignee is not null then
    perform public.log_deal_event(v, 'assigned', null, null, null,
      jsonb_build_object('assignee', v_assignee));
  end if;
  return v.id;
end;
$$;
revoke execute on function public.create_deal(uuid, uuid, uuid, uuid, text, text, date, uuid)
  from public, anon;
grant execute on function public.create_deal(uuid, uuid, uuid, uuid, text, text, date, uuid)
  to authenticated;

-- 8 ------------------------------------------------------------------------------------------
-- The titles whose accord a contract still waits for: the participations it covers (linked
-- to it, or of the artist of the person it was drafted for, in a collective) in play and
-- not validated. Internal; null when none.
create or replace function public.contract_pending_accords(p_contract_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select string_agg(public.project_title_label(x.title_id), ', ' order by x.position)
    from (
      select distinct t.id as title_id, t.position
        from public.title_participations tp
        join public.project_titles t on t.id = tp.title_id
        join public.projects p on p.id = tp.project_id and p.collective
       where tp.status not in ('declined', 'withdrawn')
         and t.status <> 'abandoned'
         and not public.participation_agreement_validated(tp.id)
         and (tp.contract_id = p_contract_id
              or exists (select 1 from public.legal_agreement_needs n
                           join public.network_contacts nc on nc.id = n.contact_id
                          where n.contract_id = p_contract_id
                            and n.project_id = tp.project_id
                            and nc.artist_id = tp.artist_id))
    ) x;
$$;
revoke execute on function public.contract_pending_accords(uuid) from public, anon, authenticated;

create or replace function public.contracts_send_after_accord()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pending text;
begin
  v_pending := public.contract_pending_accords(new.id);
  if v_pending is not null then
    raise exception 'agreement_not_validated' using errcode = 'P0001', detail = v_pending;
  end if;
  return new;
end;
$$;
revoke execute on function public.contracts_send_after_accord() from public, anon, authenticated;
create trigger b_send_after_accord before update of status on public.contracts
  for each row
  when (new.status = 'sent' and old.status is distinct from 'sent')
  execute function public.contracts_send_after_accord();

-- 9 ------------------------------------------------------------------------------------------
select public.open_participation_deal(tp.id, null, false)
  from public.title_participations tp
  join public.projects p on p.id = tp.project_id
  join public.project_titles t on t.id = tp.title_id
 where p.collective
   and p.archived_at is null
   and tp.status not in ('declined', 'withdrawn')
   and t.status <> 'abandoned'
   and tp.contract_id is null
   and not exists (select 1 from public.deals d where d.participation_id = tp.id)
 order by tp.project_id, t.position, tp.created_at;
