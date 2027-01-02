-- Creating a collective by its format (Sacha 02/01/2027): a content
-- collective (PDS Mic) takes titles of the Catalogue and a validator of the
-- Master; its shoot date is set at creation, so its deals are born with their
-- due date; a title given its master after the creation is credited as at
-- creation (Ibé 18/11/2026: PDS main, the guests featuring).

drop function public.create_collective_project(uuid, text, text, uuid, uuid, uuid, uuid[], date, bigint, text, text, uuid[], text, uuid, uuid, uuid[], jsonb, uuid);

CREATE OR REPLACE FUNCTION public.create_collective_project(p_organization_id uuid, p_title text, p_type text, p_main_artist_id uuid, p_assignee_person_id uuid, p_selection_id uuid DEFAULT NULL::uuid, p_master_ids uuid[] DEFAULT NULL::uuid[], p_due_date date DEFAULT NULL::date, p_budget_cents bigint DEFAULT NULL::bigint, p_priority text DEFAULT NULL::text, p_initial_context text DEFAULT NULL::text, p_creative_person_ids uuid[] DEFAULT NULL::uuid[], p_music_format text DEFAULT NULL::text, p_content_format_id uuid DEFAULT NULL::uuid, p_master_validator_person_id uuid DEFAULT NULL::uuid, p_guest_artist_ids uuid[] DEFAULT NULL::uuid[], p_guest_placements jsonb DEFAULT NULL::jsonb, p_deal_negotiator uuid DEFAULT NULL::uuid, p_shoot_on date DEFAULT NULL::date)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_me uuid := public.auth_person_id();
  v_direction boolean;
  -- Who holds the list (or the former selection) it is made from.
  v_holder uuid;
  v_from_list boolean := false;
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
    -- A list the viewer reads; else a selection of before the lists.
    select owner_person_id into v_holder from public.record_lists
     where id = p_selection_id
       and organization_id = p_organization_id
       and kind = 'artist'
       and (shared or owner_person_id = v_me)
     for share;
    v_from_list := found;
    if not v_from_list then
      select owner_person_id into v_holder from public.artist_selections
       where id = p_selection_id
         and organization_id = p_organization_id
         and archived_at is null
         -- A selection now a list is read as a list alone (private to
         -- another member: not found, never its former content).
         and not exists (select 1 from public.record_lists l where l.id = p_selection_id)
       for share;
    end if;
    if not found then
      raise exception 'selection_not_found' using errcode = 'P0002';
    end if;
  end if;

  -- Who creates projects, or the holder of the selection converted.
  if not v_direction
     and not (p_selection_id is not null
              and v_holder = v_me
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
                and not ((e.value ->> 'master_id')::uuid = any (coalesce(p_master_ids, '{}'::uuid[])))) then
    raise exception 'guest_title_not_chosen' using errcode = '23514';
  end if;

  insert into public.projects (organization_id, title, type, due_date, budget_cents, priority,
                               initial_context, music_format, content_format_id, artist_id,
                               master_validator_person_id, collective, shoot_on)
  values (p_organization_id, btrim(p_title), p_type, p_due_date, p_budget_cents, p_priority,
          nullif(btrim(p_initial_context), ''),
          case when p_type = 'music_release' then p_music_format end,
          case when p_type = 'content' then p_content_format_id end,
          p_main_artist_id,
          p_master_validator_person_id,
          true,
          -- Set before any guest: their deals are born with their due date.
          p_shoot_on)
  returning id into v_id;

  -- The masters chosen are linked, whatever the type (a PDS Mic has its sons
  -- already ready): each becomes a title (trigger of lot 2, with its history
  -- line).
  insert into public.project_masters (organization_id, project_id, master_id, position)
  select p_organization_id, v_id, m.id, row_number() over (order by m.first_seen)::integer
  from (
    select u.id, min(u.ordinality) as first_seen
    from unnest(coalesce(p_master_ids, '{}'::uuid[])) with ordinality as u (id, ordinality)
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
          select i.artist_id, i.position as rank
            from (
              select li.list_id as selection_id, li.artist_id, li.position
                from public.record_list_items li
               where v_from_list and li.artist_id is not null
              union all
              select si.selection_id, si.artist_id, si.position::bigint
                from public.artist_selection_items si
               where not v_from_list
            ) i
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

revoke execute on function public.create_collective_project(uuid, text, text, uuid, uuid, uuid, uuid[], date, bigint, text, text, uuid[], text, uuid, uuid, uuid[], jsonb, uuid, date)
  from public, anon;
grant execute on function public.create_collective_project(uuid, text, text, uuid, uuid, uuid, uuid[], date, bigint, text, text, uuid[], text, uuid, uuid, uuid[], jsonb, uuid, date)
  to authenticated, service_role;

comment on function public.create_collective_project(uuid, text, text, uuid, uuid, uuid, uuid[], date, bigint, text, text, uuid[], text, uuid, uuid, uuid[], jsonb, uuid, date) is
  '';

CREATE OR REPLACE FUNCTION public.credit_collective_title_at_creation(p_title_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_org uuid;
  v_project uuid;
  v_master uuid;
  v_main uuid;
  v_changed integer := 0;
  v_rows integer;
begin
  select t.organization_id, t.project_id, t.master_id, p.artist_id
    into v_org, v_project, v_master, v_main
    from public.project_titles t
    join public.projects p on p.id = t.project_id and p.collective
   where t.id = p_title_id;
  if v_master is null or v_main is null
     or public.master_in_simple_project(v_master, v_project) then
    return 0;
  end if;
  -- One writer of the master's credits at a time.
  perform 1 from public.masters m where m.id = v_master and m.archived_at is null for update;
  if not found then
    return 0;
  end if;

  -- The main artist: credited « main » (added, or its role set).
  insert into public.master_artists (organization_id, master_id, artist_id, role, position)
  select v_org, v_master, v_main, 'main',
         (select coalesce(max(ma.position), 0) + 1 from public.master_artists ma
           where ma.master_id = v_master)
   where not exists (select 1 from public.master_artists ma
                      where ma.master_id = v_master and ma.artist_id = v_main);
  get diagnostics v_rows = row_count;
  v_changed := v_changed + v_rows;
  update public.master_artists set role = 'main'
   where master_id = v_master and artist_id = v_main and role <> 'main';
  get diagnostics v_rows = row_count;
  v_changed := v_changed + v_rows;

  -- The title's guests: credited « featuring » (added after the others, or
  -- their role set).
  insert into public.master_artists (organization_id, master_id, artist_id, role, position)
  select v_org, v_master, tp.artist_id, 'featuring',
         (select coalesce(max(ma.position), 0) from public.master_artists ma
           where ma.master_id = v_master)
           + row_number() over (order by tp.created_at, tp.id)::integer
    from public.title_participations tp
   where tp.title_id = p_title_id
     and tp.artist_id <> v_main
     and tp.status not in ('declined', 'withdrawn')
     and not exists (select 1 from public.master_artists ma
                      where ma.master_id = v_master and ma.artist_id = tp.artist_id);
  get diagnostics v_rows = row_count;
  v_changed := v_changed + v_rows;
  update public.master_artists ma set role = 'featuring'
   where ma.master_id = v_master and ma.role <> 'featuring'
     and ma.artist_id <> v_main
     and exists (select 1 from public.title_participations tp
                  where tp.title_id = p_title_id and tp.artist_id = ma.artist_id
                    and tp.status not in ('declined', 'withdrawn'));
  get diagnostics v_rows = row_count;
  v_changed := v_changed + v_rows;

  -- The main artist at the head, the others in their order after it. In
  -- two steps, since (master_id, position) is checked row by row (and
  -- position >= 1).
  if exists (select 1 from public.master_artists ma
              where ma.master_id = v_master and ma.artist_id = v_main and ma.position <> 1) then
    update public.master_artists set position = position + 10000 where master_id = v_master;
    update public.master_artists ma set position = r.rank
      from (select artist_id,
                   row_number() over (order by (artist_id = v_main) desc, position)::integer as rank
              from public.master_artists where master_id = v_master) r
     where ma.master_id = v_master and ma.artist_id = r.artist_id;
  end if;
  return v_changed;
end;
$function$;

CREATE OR REPLACE FUNCTION public.attach_master_to_project_title(p_title_id uuid, p_master_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_title public.project_titles%rowtype;
  v_project public.projects%rowtype;
  v_linked boolean;
begin
  v_title := public.lock_project_title(p_title_id);
  select * into v_project from public.projects where id = v_title.project_id;
  if v_title.status = 'abandoned' then
    raise exception 'title_abandoned' using errcode = 'P0001';
  end if;
  if v_title.master_id is not null then
    raise exception 'title_has_master' using errcode = 'P0001';
  end if;
  if p_master_id is null
     or not exists (select 1 from public.masters m
                     where m.id = p_master_id
                       and m.organization_id = v_project.organization_id
                       and m.archived_at is null) then
    raise exception 'master_not_found' using errcode = '23503';
  end if;
  if exists (select 1 from public.project_titles t
              where t.project_id = v_project.id and t.master_id = p_master_id) then
    raise exception 'title_already_in_project' using errcode = '23505';
  end if;
  v_linked := exists (select 1 from public.project_masters pm
                       where pm.project_id = v_project.id and pm.master_id = p_master_id);
  if not v_linked then
    perform public.check_project_shape(
      v_project.type,
      array(select pm.master_id from public.project_masters pm
             where pm.project_id = v_project.id) || p_master_id,
      v_project.music_format);
  end if;

  set constraints public.project_titles_link deferred;
  update public.project_titles
     set master_id = p_master_id,
         status = case when status = 'planned' then 'active' else status end
   where id = p_title_id;
  if not v_linked then
    insert into public.project_masters (organization_id, project_id, master_id, position)
    values (v_project.organization_id, v_project.id, p_master_id,
            (select coalesce(max(pm.position), 0) + 1 from public.project_masters pm
              where pm.project_id = v_project.id));
  end if;
  set constraints public.project_titles_link immediate;

  -- A collective: PDS at the head, the guests in featuring, as at creation.
  perform public.credit_collective_title_at_creation(p_title_id);

  perform public.log_project_title_event(p_title_id, 'master_attached');
end;
$function$;

CREATE OR REPLACE FUNCTION public.project_masters_title()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_title uuid;
begin
  -- One numbering at a time per project.
  perform 1 from public.projects p where p.id = new.project_id and p.collective for update;
  if not found then
    return null;
  end if;
  for v_title in select * from public.fill_project_titles(new.project_id) loop
    perform public.log_project_title_event(v_title, 'added', '{"source": "link"}'::jsonb);
    -- Its main artist is credited on it, as on a title chosen at creation.
    perform public.credit_collective_title_at_creation(v_title);
  end loop;
  return null;
end;
$function$;

CREATE OR REPLACE FUNCTION public.update_project(p_project_id uuid, p_title text, p_type text, p_master_ids uuid[] DEFAULT NULL::uuid[], p_due_date date DEFAULT NULL::date, p_budget_cents bigint DEFAULT NULL::bigint, p_priority text DEFAULT NULL::text, p_initial_context text DEFAULT NULL::text, p_music_format text DEFAULT NULL::text, p_content_format_id uuid DEFAULT NULL::uuid, p_artist_id uuid DEFAULT NULL::uuid)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_org uuid;
  v_current_type text;
  v_collective boolean;
  v_main_artist uuid;
  v_requested uuid[];
  v_kept uuid[];
  v_ids uuid[] := p_master_ids;
begin
  select type, collective, artist_id into v_current_type, v_collective, v_main_artist
    from public.projects where id = p_project_id;
  -- An existing event stays one; no project becomes an event in V1.
  if p_type = 'event' and v_current_type is distinct from 'event' then
    raise exception 'project_type_unavailable';
  end if;
  if coalesce(v_collective, false) then
    -- A content collective (PDS Mic) holds titles too; without the field,
    -- they stay.
    v_requested := coalesce(p_master_ids, '{}'::uuid[]);
    v_kept := array(select t.master_id from public.project_titles t
                     where t.project_id = p_project_id and t.master_id is not null
                     order by t.position);
    if (p_type = 'music_release' or p_master_ids is not null)
       and exists (select 1 from unnest(v_kept) k where not (k = any (v_requested))) then
      raise exception 'collective_title_kept' using errcode = 'P0001';
    end if;
    v_ids := v_requested || array(select k from unnest(v_kept) k where not (k = any (v_requested)));
  end if;
  perform public.check_project_shape(p_type, v_ids, p_music_format);

  update public.projects
     set title = btrim(p_title),
         type = p_type,
         due_date = p_due_date,
         budget_cents = p_budget_cents,
         priority = p_priority,
         initial_context = nullif(btrim(p_initial_context), ''),
         music_format = case when p_type = 'music_release' then p_music_format end,
         content_format_id = case when p_type = 'content' then p_content_format_id end,
         -- A collective keeps its main artist here (set_project_main_artist
         -- below); a project from before the catalogue keeps the artist it
         -- was made with.
         artist_id = case when collective then artist_id
                          when p_type = 'content' then p_artist_id
                          else artist_id end
   where id = p_project_id
  returning organization_id into v_org;

  -- RLS filtered the row out: launched, invisible, or no right.
  if v_org is null then
    raise exception 'project_not_editable';
  end if;

  if v_collective then
    -- The main artist changes by its own gesture (its rights and checks);
    -- none given (a caller without the field) or the same: kept. The form
    -- asks for it, so an emptied field is refused there.
    if p_artist_id is not null and p_artist_id is distinct from v_main_artist then
      perform public.set_project_main_artist(p_project_id, p_artist_id);
    end if;

    delete from public.project_masters pm
     where pm.project_id = p_project_id and not (pm.master_id = any (v_ids));
    insert into public.project_masters (organization_id, project_id, master_id, position)
    select v_org, p_project_id, m.id,
           (select coalesce(max(pm.position), 0) from public.project_masters pm
             where pm.project_id = p_project_id)
             + row_number() over (order by m.first_seen)::integer
    from (
      select u.id, min(u.ordinality) as first_seen
      from unnest(v_ids) with ordinality as u (id, ordinality)
      group by u.id
    ) m
    where not exists (select 1 from public.project_masters pm
                       where pm.project_id = p_project_id and pm.master_id = m.id);
    return;
  end if;

  delete from public.project_masters where project_id = p_project_id;
  insert into public.project_masters (organization_id, project_id, master_id, position)
  select v_org, p_project_id, m.id, row_number() over (order by m.first_seen)::integer
  from (
    select u.id, min(u.ordinality) as first_seen
    from unnest(case when p_type = 'music_release' then coalesce(p_master_ids, '{}'::uuid[])
                     else '{}'::uuid[] end) with ordinality as u (id, ordinality)
    group by u.id
  ) m;
end;
$function$;
