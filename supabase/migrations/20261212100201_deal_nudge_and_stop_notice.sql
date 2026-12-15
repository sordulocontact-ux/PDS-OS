-- Deals d'un PDS MIC, suite de 20261212100101 (ticket .tickets/2026-12-11-reunion-ibe-09-12, lot
-- L1). Two notices to the negotiator:
--
--   1. « deal_withdrawn »: his deal stopped because its artist left the project (participation
--      withdrawn, or its title abandoned: stop_participation_deal, cause participation_withdrawn
--      or title_abandoned). Written by a trigger on deal_events, as the other deal notices;
--      never to whoever stopped it (notify skips the actor).
--   2. « Relancer » the negotiator (Ibé 02/12/2026: « Alizée peut suivre et relancer même
--      depuis l'application »; kept by Sacha 11/12, « Relancer depuis la vue par titre »):
--      nudge_deal_negotiator(deal), by the project's owner or the direction. Refused when the
--      deal is concluded (accord validated, contracting, signed) or stopped (deal_closed),
--      without a negotiator (negotiator_required), or nudged less than 24 hours ago
--      (nudge_too_soon: the anti-spam guard is here, not in the screen). Journal « nudged »;
--      notice « deal_nudged » to the negotiator (subject: the deal).
-- No table added.

select public.add_deal_event_kinds(array['nudged']);
select public.add_notification_kinds(array['deal_withdrawn', 'deal_nudged']);

-- 1 and 2 -------------------------------------------------------------------------------------
create or replace function public.deal_events_notify_negotiator()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
begin
  if not (new.kind = 'nudged'
          or (new.kind = 'abandoned'
              and new.detail ->> 'cause' in ('participation_withdrawn', 'title_abandoned'))) then
    return null;
  end if;
  select * into v from public.deals where id = new.deal_id;
  if not found or v.assignee_person_id is null then
    return null;
  end if;
  perform public.notify(v.organization_id, v.assignee_person_id,
                        case new.kind when 'nudged' then 'deal_nudged' else 'deal_withdrawn' end,
                        v.project_id, v.id);
  return null;
end;
$$;
revoke execute on function public.deal_events_notify_negotiator() from public, anon, authenticated;
create trigger z_notify_negotiator after insert on public.deal_events
  for each row execute function public.deal_events_notify_negotiator();

-- 2 ------------------------------------------------------------------------------------------
create or replace function public.nudge_deal_negotiator(p_deal_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
begin
  select * into v from public.deals where id = p_deal_id for update;
  if not found
     or not public.can_read_deal(v.organization_id, v.assignee_person_id, v.project_id) then
    raise exception 'deal_not_found' using errcode = 'P0002';
  end if;
  if not (public.has_permission(v.organization_id, 'validate')
          or (v.project_id is not null and public.is_project_owner(v.project_id))) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v.stage in ('contracting', 'signed', 'abandoned')
     or (v.stage = 'agreement' and v.agreement_status = 'validated') then
    raise exception 'deal_closed' using errcode = 'P0001';
  end if;
  if v.assignee_person_id is null then
    raise exception 'negotiator_required' using errcode = '22023';
  end if;
  if exists (select 1 from public.deal_events e
              where e.deal_id = v.id and e.kind = 'nudged'
                and e.created_at > now() - interval '24 hours') then
    raise exception 'nudge_too_soon' using errcode = 'P0001';
  end if;
  perform public.log_deal_event(v, 'nudged', null, null, null,
    jsonb_build_object('negotiator', v.assignee_person_id));
end;
$$;
revoke execute on function public.nudge_deal_negotiator(uuid) from public, anon;
grant execute on function public.nudge_deal_negotiator(uuid) to authenticated;

comment on function public.nudge_deal_negotiator(uuid) is
  '« Relancer » the negotiator of a deal (Ibé 02/12/2026, 12/12/2026): the project''s owner or the direction; refused once concluded or stopped, without negotiator, or within 24 hours of the last nudge; journal « nudged », notice deal_nudged (trigger z_notify_negotiator).';
