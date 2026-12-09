-- « Annuler l'échange » in every module that records one (Sacha 04/12/2026,
-- Stratégie › Démarrer: « j'ai créé un call que je ne pouvais pas annuler
-- pour commencer direct »). The Cadrage had its own function
-- (cancel_framing_call, 20261028000301); this one serves any module's
-- exchange — Cadrage, Stratégie, Direction créative, Brief du Master,
-- Production, a deal's call — with the same rule:
--
-- * only whoever owns the call (is_call_owner: the project's owner, the
--   deal's writer, a meeting's creator);
-- * only while nothing was recorded: no audio, no take begun, no
--   transcript, no report. Once recorded, nothing is deleted: the module's
--   way on is « Continuer sans le compte rendu », the call stays in Notes;
-- * the module goes back to its start choice: a start path or a start mode
--   set by this exchange alone is cleared (Direction créative:
--   design_workspaces.start_path; Brief du Master: master_briefs.start_mode).
--   The Cadrage and the Stratégie read their choice from the link row, which
--   goes with the call (on delete cascade). The Production keeps its mode
--   (« Qui produit ? » changes it), its step shows the call's form again;
-- * its in-app invitations go too (they would open a call that no longer
--   exists).
--
-- Returns the Google event to cancel (null without one): the server cancels
-- it, and Google tells the guests.

create function public.cancel_planned_exchange(p_call_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project uuid;
  v_event text;
begin
  select c.project_id into v_project from public.calls c where c.id = p_call_id;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if not public.is_call_owner(p_call_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select c.google_event_id into v_event
    from public.calls c
   where c.id = p_call_id
     and c.status = 'draft'
     and c.audio_path is null
     and not exists (select 1 from public.call_recording_takes t where t.call_id = c.id)
     and not exists (select 1 from public.transcripts t where t.call_id = c.id)
     and not exists (select 1 from public.call_reports r where r.call_id = c.id)
   for update;
  if not found then
    raise exception 'call_recorded' using errcode = '23514';
  end if;

  if v_project is not null then
    -- Direction créative: the cards again, when this was its only exchange.
    update public.design_workspaces w
       set start_path = null, start_path_by = null, start_path_at = null
     where w.project_id = v_project
       and w.start_path = 'call'
       and exists (select 1 from public.design_calls d where d.call_id = p_call_id)
       and not exists (select 1 from public.design_calls d
                        where d.project_id = v_project and d.call_id <> p_call_id);
    -- Brief du Master: its start cards again, when this was its only exchange.
    update public.master_briefs b
       set start_mode = null
     where b.project_id = v_project
       and b.start_mode = 'exchange'
       and exists (select 1 from public.master_brief_calls m where m.call_id = p_call_id)
       and not exists (select 1 from public.master_brief_calls m
                        where m.project_id = v_project and m.call_id <> p_call_id);
  end if;

  delete from public.notifications
   where kind = 'call_invited' and subject_id = p_call_id;
  delete from public.calls where id = p_call_id;
  return v_event;
end;
$$;

revoke execute on function public.cancel_planned_exchange(uuid) from public, anon;
grant execute on function public.cancel_planned_exchange(uuid) to authenticated;
