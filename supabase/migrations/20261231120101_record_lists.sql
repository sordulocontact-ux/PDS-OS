-- Listes d'artistes, de sessions et de deals (Sacha, 31/12/2026, « comme dans
-- le Réseau ») : on range à la main des lignes dans une liste nommée, qui
-- s'ouvre en dossier sur la page Artistes, Sessions studio ou Deals.
--
--   1. record_lists: a named list of one kind of record, its author's.
--      Private (« Pour moi »): read and written by its author alone, the
--      direction included. Shared: read by every active member, its records
--      added and removed by them; renamed, shared or deleted by its author.
--   2. record_list_items: its records, each once, in the order added. One
--      column per kind (a foreign key each): a record deleted leaves its
--      lists. An item is read, and a record added, only by who reads the
--      record itself (a deal keeps its own rules).
--   3. Written with the viewer's session: RLS decides, the functions below
--      only make a gesture whole (security invoker).
--   4. The selections of artists become lists shared with the team, same id
--      (their links and drafts still lead to them); the former tables are
--      kept as they are, no longer written by the app.
--   5. create_collective_project copies the artists of a list.

create table public.record_lists (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  kind text not null,
  name text not null,
  owner_person_id uuid not null default public.auth_person_id() references public.people (id),
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint record_lists_id_org_kind_key unique (id, organization_id, kind),
  constraint record_lists_kind_check check (kind in ('artist', 'session', 'deal')),
  constraint record_lists_name_check
    check (name = btrim(name) and name <> '' and char_length(name) <= 120)
);
create index record_lists_org_idx on public.record_lists (organization_id, kind, updated_at desc);
create index record_lists_owner_idx on public.record_lists (owner_person_id);
comment on table public.record_lists is
  'Lists of artists, studio sessions or deals made by hand (Sacha, 31/12/2026): private to their author, or shared with the team. The Réseau keeps its own (network_lists), which carry a follow-up.';
create trigger a_set_updated_at before update on public.record_lists
  for each row execute function public.set_updated_at();

create table public.record_list_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  list_id uuid not null,
  kind text not null,
  artist_id uuid,
  session_id uuid,
  deal_id uuid,
  position bigint generated always as identity,
  added_by uuid default public.auth_person_id() references public.people (id),
  created_at timestamptz not null default now(),
  -- The list's own kind, and that kind's column alone.
  constraint record_list_items_list_same_org
    foreign key (list_id, organization_id, kind)
    references public.record_lists (id, organization_id, kind) on delete cascade,
  constraint record_list_items_one_record check (
    (kind = 'artist') = (artist_id is not null)
    and (kind = 'session') = (session_id is not null)
    and (kind = 'deal') = (deal_id is not null)),
  constraint record_list_items_artist_same_org foreign key (artist_id, organization_id)
    references public.artists (id, organization_id) on delete cascade,
  constraint record_list_items_session_same_org foreign key (session_id, organization_id)
    references public.master_sessions (id, organization_id) on delete cascade,
  constraint record_list_items_deal_same_org foreign key (deal_id, organization_id)
    references public.deals (id, organization_id) on delete cascade,
  constraint record_list_items_artist_once unique (list_id, artist_id),
  constraint record_list_items_session_once unique (list_id, session_id),
  constraint record_list_items_deal_once unique (list_id, deal_id)
);
create index record_list_items_artist_idx on public.record_list_items (artist_id) where artist_id is not null;
create index record_list_items_session_idx on public.record_list_items (session_id) where session_id is not null;
create index record_list_items_deal_idx on public.record_list_items (deal_id) where deal_id is not null;
comment on table public.record_list_items is
  'The records of a list (record_lists), each once, in the order added: only their id, read by who reads the record.';

alter table public.record_lists enable row level security;
alter table public.record_lists force row level security;
revoke all on table public.record_lists from anon, authenticated;
grant select, delete on table public.record_lists to authenticated;
grant insert (organization_id, kind, name, shared), update (name, shared)
  on table public.record_lists to authenticated;
create policy record_lists_select on public.record_lists for select to authenticated
  using (public.is_active_member(organization_id)
         and (shared or owner_person_id = (select public.auth_person_id())));
create policy record_lists_insert on public.record_lists for insert to authenticated
  with check (public.is_active_member(organization_id)
              and owner_person_id = (select public.auth_person_id()));
create policy record_lists_update on public.record_lists for update to authenticated
  using (public.is_active_member(organization_id)
         and owner_person_id = (select public.auth_person_id()))
  with check (owner_person_id = (select public.auth_person_id()));
create policy record_lists_delete on public.record_lists for delete to authenticated
  using (public.is_active_member(organization_id)
         and owner_person_id = (select public.auth_person_id()));

alter table public.record_list_items enable row level security;
alter table public.record_list_items force row level security;
revoke all on table public.record_list_items from anon, authenticated;
grant select, delete on table public.record_list_items to authenticated;
grant insert (organization_id, list_id, kind, artist_id, session_id, deal_id)
  on table public.record_list_items to authenticated;
-- The subqueries read with the viewer's own rights: the list, and the record.
create policy record_list_items_select on public.record_list_items for select to authenticated
  using (exists (select 1 from public.record_lists l where l.id = list_id)
         and (deal_id is null or exists (select 1 from public.deals d where d.id = deal_id)));
create policy record_list_items_insert on public.record_list_items for insert to authenticated
  with check (exists (select 1 from public.record_lists l where l.id = list_id)
              and (artist_id is null or exists (select 1 from public.artists a where a.id = artist_id))
              and (session_id is null or exists (select 1 from public.master_sessions s where s.id = session_id))
              and (deal_id is null or exists (select 1 from public.deals d where d.id = deal_id)));
create policy record_list_items_delete on public.record_list_items for delete to authenticated
  using (exists (select 1 from public.record_lists l where l.id = list_id));

-- A record added or removed makes its list the latest changed (its updater
-- is not always its author: definer).
create function public.touch_record_list() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.record_lists set updated_at = now()
   where id = coalesce(new.list_id, old.list_id);
  return null;
end;
$$;
revoke execute on function public.touch_record_list() from public, anon, authenticated;
create trigger touch_record_list after insert or delete on public.record_list_items
  for each row execute function public.touch_record_list();

/* Records added to a list, those already in it left as they are: the ids
   really added (« Annuler » takes these out, not the others). */
create function public.add_records_to_list(p_list_id uuid, p_record_ids uuid[])
returns uuid[] language plpgsql set search_path = '' as $$
declare
  v_list public.record_lists%rowtype;
  v_added uuid[];
begin
  select * into v_list from public.record_lists where id = p_list_id;
  if not found then
    raise exception 'list_not_found' using errcode = 'P0002';
  end if;
  with added as (
    insert into public.record_list_items (organization_id, list_id, kind, artist_id, session_id, deal_id)
    select v_list.organization_id, v_list.id, v_list.kind,
           case when v_list.kind = 'artist' then r.id end,
           case when v_list.kind = 'session' then r.id end,
           case when v_list.kind = 'deal' then r.id end
      from (select u.id, min(u.n) as n
              from unnest(coalesce(p_record_ids, '{}'::uuid[])) with ordinality as u (id, n)
             group by u.id) r
     order by r.n
    on conflict do nothing
    returning coalesce(artist_id, session_id, deal_id) as id
  )
  select coalesce(array_agg(id), '{}'::uuid[]) into v_added from added;
  return v_added;
end;
$$;

create function public.create_record_list(
  p_organization_id uuid, p_kind text, p_name text, p_shared boolean, p_record_ids uuid[])
returns uuid language plpgsql set search_path = '' as $$
declare
  v_id uuid;
begin
  insert into public.record_lists (organization_id, kind, name, shared)
  values (p_organization_id, p_kind, btrim(p_name), coalesce(p_shared, false))
  returning id into v_id;
  perform public.add_records_to_list(v_id, p_record_ids);
  return v_id;
end;
$$;

create function public.remove_records_from_list(p_list_id uuid, p_record_ids uuid[])
returns integer language plpgsql set search_path = '' as $$
declare
  v_removed integer;
begin
  delete from public.record_list_items
   where list_id = p_list_id
     and coalesce(artist_id, session_id, deal_id) = any (coalesce(p_record_ids, '{}'::uuid[]));
  get diagnostics v_removed = row_count;
  return v_removed;
end;
$$;
revoke execute on function public.add_records_to_list(uuid, uuid[]) from public, anon;
revoke execute on function public.create_record_list(uuid, text, text, boolean, uuid[]) from public, anon;
revoke execute on function public.remove_records_from_list(uuid, uuid[]) from public, anon;
grant execute on function public.add_records_to_list(uuid, uuid[]) to authenticated;
grant execute on function public.create_record_list(uuid, text, text, boolean, uuid[]) to authenticated;
grant execute on function public.remove_records_from_list(uuid, uuid[]) to authenticated;

-- The selections of artists, read by the whole team: shared lists -----------------------
insert into public.record_lists (id, organization_id, kind, name, owner_person_id, shared, created_at, updated_at)
select id, organization_id, 'artist', btrim(name), owner_person_id, true, created_at, updated_at
  from public.artist_selections where archived_at is null;
insert into public.record_list_items (organization_id, list_id, kind, artist_id, added_by, created_at)
select i.organization_id, i.selection_id, 'artist', i.artist_id, i.added_by, i.created_at
  from public.artist_selection_items i
  join public.record_lists l on l.id = i.selection_id
 order by i.selection_id, i.position;

-- A collective project from a list of artists -------------------------------------------
CREATE OR REPLACE FUNCTION public.create_collective_project(p_organization_id uuid, p_title text, p_type text, p_main_artist_id uuid, p_assignee_person_id uuid, p_selection_id uuid DEFAULT NULL::uuid, p_master_ids uuid[] DEFAULT NULL::uuid[], p_due_date date DEFAULT NULL::date, p_budget_cents bigint DEFAULT NULL::bigint, p_priority text DEFAULT NULL::text, p_initial_context text DEFAULT NULL::text, p_creative_person_ids uuid[] DEFAULT NULL::uuid[], p_music_format text DEFAULT NULL::text, p_content_format_id uuid DEFAULT NULL::uuid, p_master_validator_person_id uuid DEFAULT NULL::uuid, p_guest_artist_ids uuid[] DEFAULT NULL::uuid[], p_guest_placements jsonb DEFAULT NULL::jsonb, p_deal_negotiator uuid DEFAULT NULL::uuid)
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
