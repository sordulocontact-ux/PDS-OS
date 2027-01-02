-- « Pousser un titre » : une action ajoutée au Marketing après la validation
-- de la Stratégie (proto v6 « Marketing d'un PDS Mic », validé par Sacha le
-- 30/12/2026).
--
-- The Brief de sortie is written while the Stratégie is open
-- (strategy_is_editable). Once it is validated, the project's owner could
-- move an action (move_marketing_action, 20261212120101) but neither add nor
-- remove one without a revision of the whole Brief. Now:
--   1. levers.title_id: the title a campaign (presse, influence, live…) is
--      for, as deliverable_titles says it for a content. Null: the whole
--      project, as every lever written before.
--   2. marketing_action_begun: a work exists on an action. The empty Fiche
--      born with every content (z_design_mirror, z_sheet) is not one.
--   3. add_marketing_action: the row the Brief itself would write
--      (saveBriefAction, lib/marketing/strategy/action-rows.ts), so that the
--      budget, PO, the parcours and the Bilan read it without a change.
--   4. remove_marketing_action: an action nobody has worked on goes, with
--      its planned estimate.
--
-- Nothing changes for the code already online: a nullable column it does
-- not read, new functions, no signature touched. No new table, so no
-- attach_project_live; delete_project_row already empties levers and
-- strategy_deliverables before the titles.

-- 1 ------------------------------------------------------------------------------------------
alter table public.levers
  add column title_id uuid,
  -- A title of the same project; a title deleted leaves its campaign to the
  -- whole project (deliverable_titles does the same: no row left).
  add constraint levers_title_same_project
    foreign key (title_id, project_id)
    references public.project_titles (id, project_id)
    on delete set null (title_id);

create index levers_title_idx on public.levers (title_id) where title_id is not null;

-- Read with the table (« grant select on table », 20260926001101). Never
-- granted for insert or update: those are given column by column, and only
-- add_marketing_action writes it.

-- 2 ------------------------------------------------------------------------------------------
-- Has anybody worked on this action? Null when it does not exist or belongs
-- to a project the caller does not see. Not counted, because nobody did
-- them: the Conception line and the Fiche created with the content, its
-- default validators, and its responsible when « le créatif écrit les
-- fiches » assigns her by itself (z_creative_writes).
create function public.marketing_action_begun(p_kind text, p_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_project uuid;
  v_lever uuid;
begin
  if p_kind = 'deliverable' then
    select d.project_id, d.lever_id into v_project, v_lever
      from public.strategy_deliverables d where d.id = p_id;
  elsif p_kind = 'lever' then
    select l.project_id into v_project from public.levers l where l.id = p_id;
  end if;
  if v_project is null or not public.can_see_project(v_project) then
    return null;
  end if;

  if p_kind = 'lever' then
    return
      exists (select 1 from public.marketing_activations a where a.lever_id = p_id)
      -- A content hangs on it: the action is that content.
      or exists (select 1 from public.strategy_deliverables d where d.lever_id = p_id)
      or exists (select 1 from public.design_deliverables dd where dd.lever_id = p_id)
      or exists (select 1 from public.budget_lines b
                  where b.lever_id = p_id
                    and (b.status <> 'planned' or b.invoice_id is not null
                         or b.attachment_file_id is not null));
  end if;

  return
    exists (select 1 from public.production_sheets s where s.deliverable_id = p_id)
    or exists (select 1 from public.deliverable_deliveries v where v.deliverable_id = p_id)
    or exists (select 1 from public.design_versions v where v.deliverable_id = p_id)
    or exists (select 1 from public.marketing_activations a where a.deliverable_id = p_id)
    -- Its lever's own activation, when it is the lever's only content: the
    -- app shows the two as one action (lib/marketing/actions/compose.ts).
    or (v_lever is not null
        and exists (select 1 from public.marketing_activations a
                     where a.lever_id = v_lever and a.kind = 'content'
                       and a.deliverable_id is null)
        and not exists (select 1 from public.strategy_deliverables o
                         where o.lever_id = v_lever and o.id <> p_id))
    or exists (select 1 from public.activation_dependencies x where x.deliverable_id = p_id)
    or exists (select 1 from public.tasks t where t.deliverable_id = p_id)
    or exists (select 1 from public.budget_lines b
                where b.deliverable_id = p_id
                  and (b.status <> 'planned' or b.invoice_id is not null
                       or b.attachment_file_id is not null))
    -- Said about it in the Conception: an answer, a reference.
    or exists (select 1 from public.design_deliverables dd
                where dd.strategy_deliverable_id = p_id
                  and (exists (select 1 from public.design_intentions i
                                where i.design_deliverable_id = dd.id)
                       or exists (select 1 from public.design_reference_links r
                                   where r.design_deliverable_id = dd.id)))
    or exists (
      select 1
        from public.design_deliverables dd
        join public.design_sheets s on s.design_deliverable_id = dd.id
       where dd.strategy_deliverable_id = p_id
         and (
           -- Every save of the Fiche by a person says who (updated_by); a
           -- Fiche created by hand may carry an intention or a day, and the
           -- platforms are completed without it (20261207100301).
           s.updated_by is not null
           or btrim(coalesce(s.intention, '')) <> ''
           or s.delivery_date is not null
           or cardinality(s.platforms) > 0
           or exists (select 1 from public.design_sheet_items i
                       where i.sheet_id = s.id
                         and (btrim(coalesce(i.objective, '')) <> ''
                              or btrim(coalesce(i.concept, '')) <> ''
                              or btrim(coalesce(i.notes, '')) <> ''
                              or i.reference_url is not null
                              or i.delivery_date is not null
                              or i.publish_date is not null
                              or i.responsible_person_id is not null))
           or exists (select 1 from public.design_submissions x where x.sheet_id = s.id)
           or exists (select 1 from public.design_handoffs h where h.sheet_id = s.id)));
end;
$$;
revoke execute on function public.marketing_action_begun(text, uuid) from public, anon;
grant execute on function public.marketing_action_begun(text, uuid) to authenticated;

-- 3 ------------------------------------------------------------------------------------------
-- p_title_id null: an action of the whole project, with no release (it counts
-- its J-n from the project's own). A title: its live release when it has one.
-- Returns what the row is ('deliverable' or 'lever') and its id, as
-- move_marketing_action takes them.
create function public.add_marketing_action(
  p_project_id uuid,
  p_action_type text,
  p_name text,
  p_title_id uuid default null,
  p_offset_days integer default null,
  p_end_offset_days integer default null,
  p_timing_kind text default null)
returns table (kind text, id uuid)
language plpgsql
security definer
set search_path = ''
as $$
-- `kind` and `id` are also the returned columns: in a query, the table's.
#variable_conflict use_column
declare
  v_project public.projects%rowtype;
  v_title public.project_titles%rowtype;
  v_name text := btrim(coalesce(p_name, ''), E' \t\r\n');
  v_release uuid;
  v_end integer;
  v_content boolean;
  v_id uuid;
begin
  if not public.can_see_project(p_project_id) then
    raise exception 'project_not_found' using errcode = 'P0002';
  end if;
  -- One writer at a time: a title abandoned meanwhile is seen.
  select p.* into v_project from public.projects p where p.id = p_project_id for update;
  if not public.is_project_owner(p_project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  if v_project.archived_at is not null then
    raise exception 'project_archived';
  end if;
  if not exists (
    select 1 from public.project_stages s
      join public.stage_definitions d on d.id = s.stage_definition_id
     where s.project_id = p_project_id and d.key = 'launch_strategy'
       and s.state = 'validated') then
    raise exception 'strategy_not_validated';
  end if;

  -- The eight types of the Planche (lib/marketing/planche/types.ts).
  if p_action_type is null
     or p_action_type not in ('clip', 'social', 'playlist', 'press',
                              'influence', 'visual', 'event', 'other')
     or v_name = '' or char_length(v_name) > 200
     or (p_timing_kind is not null
         and p_timing_kind not in ('deadline', 'launch', 'period'))
     or abs(p_offset_days) > 365
     or abs(p_end_offset_days) > 365
     or (p_end_offset_days is not null
         and (p_offset_days is null or p_end_offset_days < p_offset_days)) then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  -- As the Brief's own writes (datesOf, endAfter): an end for a period only,
  -- seven days when nobody said it, none « À dater ».
  if p_timing_kind = 'period' and p_offset_days is not null then
    v_end := coalesce(p_end_offset_days, least(365, p_offset_days + 7));
  end if;

  if p_title_id is not null then
    select t.* into v_title from public.project_titles t
     where t.id = p_title_id and t.project_id = p_project_id;
    if not found then
      raise exception 'title_not_found' using errcode = 'P0002';
    end if;
    if v_title.status = 'abandoned' then
      raise exception 'title_abandoned' using errcode = 'P0001';
    end if;
    select r.id into v_release from public.releases r
     where r.project_title_id = p_title_id and r.project_id = p_project_id
       and r.archived_at is null;
  end if;

  v_content := p_action_type in ('clip', 'social', 'visual');
  if v_content then
    insert into public.strategy_deliverables as d
      (organization_id, project_id, title, action_type, release_id, release_offset_days,
       release_end_offset_days, timing_kind)
    values (v_project.organization_id, p_project_id, v_name, p_action_type, v_release,
            p_offset_days, v_end, p_timing_kind)
    returning d.id into v_id;
    if p_title_id is not null then
      insert into public.deliverable_titles
        (organization_id, project_id, strategy_deliverable_id, scope, title_id, created_by)
      values (v_project.organization_id, p_project_id, v_id, 'titles', p_title_id,
              public.auth_person_id());
    end if;
    return query select 'deliverable'::text, v_id;
    return;
  end if;

  insert into public.levers as l
    (organization_id, project_id, label, family, action_type, state, review_status,
     source_type, no_deliverables, title_id, release_id, release_offset_days,
     release_end_offset_days, timing_kind)
  values (v_project.organization_id, p_project_id, v_name,
          -- leverFamily (lib/marketing/strategy/action-rows.ts).
          case p_action_type when 'event' then 'experiences_activations'
                             when 'other' then 'other'
                             else 'promotion_distribution' end,
          p_action_type, 'selected', 'confirmed', 'manual', true, p_title_id, v_release,
          p_offset_days, v_end, p_timing_kind)
  returning l.id into v_id;
  return query select 'lever'::text, v_id;
end;
$$;
revoke execute on function
  public.add_marketing_action(uuid, text, text, uuid, integer, integer, text)
  from public, anon;
grant execute on function
  public.add_marketing_action(uuid, text, text, uuid, integer, integer, text)
  to authenticated;

-- 4 ------------------------------------------------------------------------------------------
-- As « Supprimer » in the Brief (removeBriefAction): the planned estimate
-- first, then a content is deleted (its Conception line and empty Fiche go
-- with it, on delete cascade), a lever is set aside, never deleted (its
-- provenance stays).
create function public.remove_marketing_action(p_kind text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project_id uuid;
  v_archived timestamptz;
begin
  if p_kind = 'deliverable' then
    select d.project_id into v_project_id
      from public.strategy_deliverables d where d.id = p_id;
  elsif p_kind = 'lever' then
    -- One already set aside is no action any more.
    select l.project_id into v_project_id
      from public.levers l where l.id = p_id and l.state <> 'rejected';
  else
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  if v_project_id is null or not public.can_see_project(v_project_id) then
    raise exception 'action_not_found';
  end if;
  select p.archived_at into v_archived
    from public.projects p where p.id = v_project_id for update;
  if not public.is_project_owner(v_project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  if v_archived is not null then
    raise exception 'project_archived';
  end if;
  if not exists (
    select 1 from public.project_stages s
      join public.stage_definitions d on d.id = s.stage_definition_id
     where s.project_id = v_project_id and d.key = 'launch_strategy'
       and s.state = 'validated') then
    raise exception 'strategy_not_validated';
  end if;
  -- The row itself, locked: a Fiche, a production or an activation being
  -- hung on it waits (their foreign key), or is seen below.
  if p_kind = 'deliverable' then
    perform 1 from public.strategy_deliverables d where d.id = p_id for update;
  else
    perform 1 from public.levers l where l.id = p_id for update;
  end if;
  -- Null (gone meanwhile) is refused too.
  if public.marketing_action_begun(p_kind, p_id) is distinct from false then
    raise exception 'action_started';
  end if;

  if p_kind = 'deliverable' then
    delete from public.budget_lines b where b.deliverable_id = p_id and b.status = 'planned';
    delete from public.strategy_deliverables d where d.id = p_id;
  else
    delete from public.budget_lines b
     where b.lever_id = p_id and b.deliverable_id is null and b.status = 'planned';
    update public.levers l set state = 'rejected' where l.id = p_id;
  end if;
end;
$$;
revoke execute on function public.remove_marketing_action(text, uuid) from public, anon;
grant execute on function public.remove_marketing_action(text, uuid) to authenticated;
