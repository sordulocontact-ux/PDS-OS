-- « Modifier les deals » d'un PDS MIC (12/12/2026, retour de vérification à l'écran) : the form
-- opens prefilled with what the deals ticked have in common (« ne jamais faire retaper »), and
-- saving changes only what was changed. transmit_participations (20261212100101) required a
-- negotiator and a date to come each time: a deal whose date had passed could not change hands
-- without a new date.
--
-- edit_participation_deals(project, participations, assignee?, due_on?, note?): same rights and
-- checks as transmit_participations (the project's owner or the direction, participations in
-- play of the project, a negotiator who negotiates, never a signed deal); a null assignee or
-- date keeps each deal's own; a date given is never past (due_on_past); nothing given at all:
-- nothing_to_change. A participation without a live deal gets one (open_participation_deal:
-- the negotiator given, else the business manager, who is then told by it). The negotiator
-- named is told once, when a deal changes hands. The journal line « transmitted » says what
-- changed, the note as its reason. Returns the number of deals written.
-- transmit_participations stays as it is (its callers and tests). No table added.

create or replace function public.edit_participation_deals(
  p_project_id uuid,
  p_participation_ids uuid[],
  p_assignee uuid default null,
  p_due_on date default null,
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
  v_detail jsonb;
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
  if p_assignee is null and p_due_on is null and v_note is null then
    raise exception 'nothing_to_change' using errcode = '22023';
  end if;
  perform public.check_deal_assignee(v_org, p_assignee);
  if p_due_on is not null and p_due_on < public.paris_today() then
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
      -- Without a negotiator given, the business manager's, told by the opening itself.
      v_deal := public.open_participation_deal(v_id, p_assignee, p_assignee is null);
      if v_deal is null then
        raise exception 'participation_not_in_play' using errcode = 'P0001';
      end if;
      if p_assignee is not null then
        v_handed := v_handed + 1;
      end if;
    end if;
    select * into v from public.deals where id = v_deal for update;
    if v.stage = 'signed' then
      raise exception 'deal_closed' using errcode = 'P0001';
    end if;

    v_detail := '{}'::jsonb;
    if p_assignee is not null and v.assignee_person_id is distinct from p_assignee then
      update public.deals set assignee_person_id = p_assignee
       where id = v.id returning * into v;
      perform public.log_deal_event(v, 'assigned', null, null, null,
        jsonb_build_object('assignee', p_assignee, 'transmitted', true));
      v_handed := v_handed + 1;
    end if;
    if p_assignee is not null then
      v_detail := v_detail || jsonb_build_object('assignee', p_assignee);
    end if;
    if p_due_on is not null then
      update public.deals set due_on = p_due_on, due_notified_on = null
       where id = v.id returning * into v;
      v_detail := v_detail || jsonb_build_object('due_on', p_due_on);
    end if;
    perform public.log_deal_event(v, 'transmitted', null, null, v_note,
      v_detail || jsonb_build_object('edited', true));
    v_count := v_count + 1;
  end loop;

  if v_handed > 0 then
    perform public.notify_deals_transmitted(v_org, p_assignee, p_project_id);
  end if;
  return v_count;
end;
$$;
revoke execute on function public.edit_participation_deals(uuid, uuid[], uuid, date, text)
  from public, anon;
grant execute on function public.edit_participation_deals(uuid, uuid[], uuid, date, text)
  to authenticated;

comment on function public.edit_participation_deals(uuid, uuid[], uuid, date, text) is
  '« Modifier les deals » (12/12/2026): the project''s owner or the direction; a null negotiator or date keeps each deal''s own, a date given is never past; the negotiator is told once when a deal changes hands; journal « transmitted » (detail.edited). transmit_participations stays for its former callers.';
