-- A guest added after a collective's creation got a deal nobody negotiated when
-- the organization has two business managers (test PDS Mic of 01/01/2027):
-- open_participation_deal now takes the negotiator of the project's other
-- participations before that last rule. create or replace keeps its rights.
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
    -- A guest added later: who negotiates the project's other participations,
    -- the latest named who is still a member able to negotiate.
    (select d.assignee_person_id
       from public.deals d
       join public.memberships m
         on m.person_id = d.assignee_person_id and m.organization_id = d.organization_id
       join public.accounts a on a.id = m.approved_account_id and a.disabled_at is null
      where d.project_id = v_part.project_id
        and d.participation_id is not null
        and m.status = 'approved'
        and 'negotiate' = any (public.role_permissions(m.role))
      order by d.created_at desc, d.id
      limit 1),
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
