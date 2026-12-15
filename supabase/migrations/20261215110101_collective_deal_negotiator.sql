-- « Négocié par » dans « Nouveau projet » d'un collectif (Sacha, 15/12/2026) : the direction
-- (or the holder converting her selection) names who negotiates the deals its guests open,
-- prefilled by the form when the organization has a single business manager. Before, the
-- deals went to the business manager only when there was exactly one, « À affecter » else,
-- and nothing said so at creation.
--
--   1. create_collective_project takes p_deal_negotiator (last, optional): a member who
--      negotiates (check_deal_assignee, « assignee_cannot_negotiate »), set for the
--      transaction in « pds.deal_negotiator ».
--   2. open_participation_deal gives a deal to p_assignee, else that negotiator, else the
--      business manager (organization_business_manager), as before. The negotiator is told
--      once per project (notify_deals_transmitted), never the business manager in between.
-- No table added.

-- 1 ------------------------------------------------------------------------------------------
drop function public.create_collective_project(uuid, text, text, uuid, uuid, uuid, uuid[], date, bigint, text, text, uuid[], text, uuid, uuid, uuid[], jsonb);

CREATE OR REPLACE FUNCTION public.create_collective_project(p_organization_id uuid, p_title text, p_type text, p_main_artist_id uuid, p_assignee_person_id uuid, p_selection_id uuid DEFAULT NULL::uuid, p_master_ids uuid[] DEFAULT NULL::uuid[], p_due_date date DEFAULT NULL::date, p_budget_cents bigint DEFAULT NULL::bigint, p_priority text DEFAULT NULL::text, p_initial_context text DEFAULT NULL::text, p_creative_person_ids uuid[] DEFAULT NULL::uuid[], p_music_format text DEFAULT NULL::text, p_content_format_id uuid DEFAULT NULL::uuid, p_master_validator_person_id uuid DEFAULT NULL::uuid, p_guest_artist_ids uuid[] DEFAULT NULL::uuid[], p_guest_placements jsonb DEFAULT NULL::jsonb, p_deal_negotiator uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_me uuid := public.auth_person_id();
  v_direction boolean;
  v_selection public.artist_selections%rowtype;
  v_placements jsonb := coalesce(p_guest_placements, '[]'::jsonb);
  v_placed_artists uuid[];
  v_checked bigint;
  v_id uuid;
  v_assignment uuid;
  v_creative uuid;
  v_artist uuid;
  v_master uuid;
  v_title uuid;
  v_placed boolean;
begin
  if v_me is null or not public.is_active_member(p_organization_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  v_direction := public.has_permission(p_organization_id, 'create_projects');

  if p_selection_id is not null then
    -- Read once: its artists are copied as they are now (no live link).
    select * into v_selection from public.artist_selections
     where id = p_selection_id
       and organization_id = p_organization_id
       and archived_at is null
     for share;
    if not found then
      raise exception 'selection_not_found' using errcode = 'P0002';
    end if;
  end if;

  -- Who creates projects, or the holder of the selection converted.
  if not v_direction
     and not (p_selection_id is not null
              and v_selection.owner_person_id = v_me
              and public.has_permission(p_organization_id, 'manage_catalog')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  -- The holder runs the project: its manager is no one else.
  if not v_direction and p_assignee_person_id is distinct from v_me then
    raise exception 'assignee_not_self' using errcode = '42501';
  end if;
  if p_assignee_person_id is null
     or not public.person_has_permission(p_organization_id, p_assignee_person_id, 'pilot_projects') then
    raise exception 'invalid_assignee';
  end if;
  -- Who negotiates the deals the guests open (15/12/2026): a member who
  -- negotiates, else none (the business manager's rule applies). Read by
  -- open_participation_deal for this transaction only.
  perform public.check_deal_assignee(p_organization_id, p_deal_negotiator);
  perform set_config('pds.deal_negotiator', coalesce(p_deal_negotiator::text, ''), true);

  -- Same shape rules as any project (the event branch closed in V1).
  if p_type = 'event' then
    raise exception 'project_type_unavailable';
  end if;
  perform public.check_project_shape(p_type, p_master_ids, p_music_format);
  if p_main_artist_id is null then
    raise exception 'artist_required' using errcode = '23514';
  end if;
  if not exists (select 1 from public.artists a
                  where a.id = p_main_artist_id
                    and a.organization_id = p_organization_id
                    and a.archived_at is null) then
    raise exception 'artist_not_found' using errcode = '23503';
  end if;

  -- The placements' shape: a list of objects, each an artist and a master
  -- or none, the artist of the organization, the master one of those chosen.
  if jsonb_typeof(v_placements) <> 'array'
     or exists (select 1 from jsonb_array_elements(v_placements) e (value)
                 where jsonb_typeof(e.value) <> 'object'
                    or jsonb_typeof(e.value -> 'artist_id') is distinct from 'string'
                    or coalesce(jsonb_typeof(e.value -> 'master_id'), 'null') not in ('string', 'null')) then
    raise exception 'invalid_guest_placements' using errcode = '22023';
  end if;
  begin
    select coalesce(array_agg(distinct (e.value ->> 'artist_id')::uuid), '{}'::uuid[])
      into v_placed_artists
      from jsonb_array_elements(v_placements) e (value);
    -- count() casts every master given: a malformed one is refused here.
    select count((e.value ->> 'master_id')::uuid) into v_checked
      from jsonb_array_elements(v_placements) e (value);
  exception when invalid_text_representation then
    raise exception 'invalid_guest_placements' using errcode = '22023';
  end;
  if exists (select 1 from unnest(coalesce(p_guest_artist_ids, '{}'::uuid[]) || v_placed_artists) g (id)
              where not exists (select 1 from public.artists a
                                 where a.id = g.id and a.organization_id = p_organization_id
                                   and a.archived_at is null)) then
    raise exception 'artist_not_found' using errcode = '23503';
  end if;
  if exists (select 1 from jsonb_array_elements(v_placements) e (value)
              where e.value ->> 'master_id' is not null
                and not ((e.value ->> 'master_id')::uuid = any (
                  case when p_type = 'music_release' then coalesce(p_master_ids, '{}'::uuid[])
                       else '{}'::uuid[] end))) then
    raise exception 'guest_title_not_chosen' using errcode = '23514';
  end if;

  insert into public.projects (organization_id, title, type, due_date, budget_cents, priority,
                               initial_context, music_format, content_format_id, artist_id,
                               master_validator_person_id, collective)
  values (p_organization_id, btrim(p_title), p_type, p_due_date, p_budget_cents, p_priority,
          nullif(btrim(p_initial_context), ''),
          case when p_type = 'music_release' then p_music_format end,
          case when p_type = 'content' then p_content_format_id end,
          p_main_artist_id,
          case when p_type = 'music_release' then p_master_validator_person_id end,
          true)
  returning id into v_id;

  -- A music release links the masters chosen: each becomes a title (trigger
  -- of lot 2, with its history line).
  insert into public.project_masters (organization_id, project_id, master_id, position)
  select p_organization_id, v_id, m.id, row_number() over (order by m.first_seen)::integer
  from (
    select u.id, min(u.ordinality) as first_seen
    from unnest(case when p_type = 'music_release' then coalesce(p_master_ids, '{}'::uuid[])
                     else '{}'::uuid[] end) with ordinality as u (id, ordinality)
    group by u.id
  ) m;

  if v_direction then
    perform public.transmit_project(v_id, p_assignee_person_id, null);
  else
    -- The holder: transmitted to themself and accepted at once (the launch,
    -- respond_to_assignment), so the history says who took it and when.
    insert into public.project_assignments (organization_id, project_id, assignee_person_id, assigned_by)
    values (p_organization_id, v_id, v_me, v_me)
    returning id into v_assignment;
    perform public.respond_to_assignment(v_assignment, 'accepted');
  end if;

  -- Its owner once accepted, the direction otherwise (can_manage_creatives).
  foreach v_creative in array coalesce(p_creative_person_ids, array[]::uuid[])
  loop
    perform public.add_project_creative(v_id, v_creative);
  end loop;

  -- The guests placed on their son, in their order: a proposed participation
  -- on the title of that master; without one, a title without a name of
  -- their own (one per artist). Never the main artist, each placement once.
  for v_artist, v_master in
    select artist_id, master_id from (
      select distinct on (artist_id, master_id) artist_id, master_id, ordinality
        from (
          select (e.value ->> 'artist_id')::uuid as artist_id,
                 (e.value ->> 'master_id')::uuid as master_id,
                 e.ordinality
            from jsonb_array_elements(v_placements) with ordinality as e (value, ordinality)
        ) p
       where artist_id <> p_main_artist_id
       order by artist_id, master_id, ordinality
    ) placements
    order by ordinality
  loop
    if v_master is not null then
      select t.id into v_title from public.project_titles t
       where t.project_id = v_id and t.master_id = v_master;
      perform public.add_title_participation(v_title, v_artist);
    elsif not exists (select 1 from public.title_participations tp
                       where tp.project_id = v_id and tp.artist_id = v_artist) then
      v_title := public.add_project_title(v_id);
      perform public.add_title_participation(v_title, v_artist);
    end if;
  end loop;

  -- The selection's live artists in its order, then the guests named without
  -- a son in theirs, each once, never the main artist nor an artist placed
  -- above: a proposed participation on each title chosen that credits them
  -- (M2), else on a title without a name.
  for v_artist in
    select artist_id from (
      select distinct on (artist_id) artist_id, rank
        from (
          select i.artist_id, i.position::bigint as rank
            from public.artist_selection_items i
            join public.artists a on a.id = i.artist_id
           where p_selection_id is not null
             and i.selection_id = p_selection_id
             and a.archived_at is null
          union all
          select g.id, 1000000 + g.ordinality
            from unnest(coalesce(p_guest_artist_ids, '{}'::uuid[])) with ordinality as g (id, ordinality)
        ) all_guests
       where artist_id <> p_main_artist_id
         and not (artist_id = any (v_placed_artists))
       order by artist_id, rank
    ) guests
    order by rank
  loop
    v_placed := false;
    for v_title in
      select t.id from public.project_titles t
       where t.project_id = v_id
         and exists (select 1 from public.master_artists ma
                      where ma.master_id = t.master_id and ma.artist_id = v_artist)
       order by t.position
    loop
      perform public.add_title_participation(v_title, v_artist);
      v_placed := true;
    end loop;
    if not v_placed then
      v_title := public.add_project_title(v_id);
      perform public.add_title_participation(v_title, v_artist);
    end if;
  end loop;

  -- Each title chosen: the main artist at the head of its credits, its
  -- guests in featuring (M3).
  perform public.credit_collective_title_at_creation(t.id)
     from public.project_titles t
    where t.project_id = v_id and t.master_id is not null;

  perform set_config('pds.deal_negotiator', '', true);
  return v_id;
end;
$function$;

revoke execute on function public.create_collective_project(uuid, text, text, uuid, uuid, uuid, uuid[], date, bigint, text, text, uuid[], text, uuid, uuid, uuid[], jsonb, uuid)
  from public, anon;
grant execute on function public.create_collective_project(uuid, text, text, uuid, uuid, uuid, uuid[], date, bigint, text, text, uuid[], text, uuid, uuid, uuid[], jsonb, uuid)
  to authenticated;

-- 2 ------------------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.open_participation_deal(p_participation_id uuid, p_assignee uuid DEFAULT NULL::uuid, p_notify boolean DEFAULT true)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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

  -- The negotiator named when the collective was created (create_collective_project,
  -- this transaction), else the business manager.
  v_assignee := coalesce(
    p_assignee,
    nullif(current_setting('pds.deal_negotiator', true), '')::uuid,
    public.organization_business_manager(v_part.organization_id));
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
$function$;
