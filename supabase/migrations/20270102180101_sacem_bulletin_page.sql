-- The SACEM bulletin on one page (proto « Le bulletin SACEM » V2, Sacha
-- 02/01/2027).
--
-- 1. The deposit is dated by who files it: it is often recorded a day or two
--    after the SACEM received it.
-- 2. A work the title borrows from is declared from the bulletin: one more
--    clearance to secure, those already declared untouched (the Questions'
--    answer replaces them all).

-- ------------------------------------------------------------- 1. Deposit
-- One more argument, with a default: the former signature goes, or the API
-- could not tell them apart.
drop function public.submit_formality(uuid, text, text);

create function public.submit_formality(
  p_formality_id uuid, p_proof text, p_file text default null, p_on date default null)
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
  v public.legal_formalities%rowtype := public.formality_for_write(p_formality_id);
  v_file text;
  v_note text := nullif(btrim(coalesce(p_proof, '')), '');
  v_today date := (now() at time zone 'Europe/Paris')::date;
  v_on date := coalesce(p_on, v_today);
begin
  if v.status <> 'ready_to_submit' then raise exception 'formality_not_ready' using errcode = 'P0001'; end if;
  if v_on > v_today then raise exception 'formality_day_invalid' using errcode = 'P0001'; end if;
  -- JUR-03: the deposit receipt, a file.
  v_file := public.formality_proof_file(v, p_file);
  update public.legal_formalities
     set status = 'submitted', submission_proof = coalesce(v_note, split_part(v_file, '/', 4)),
         submission_file = v_file, reopened = '{}',
         -- An earlier day has no hour: noon in Paris, the same day everywhere.
         submitted_at = case when v_on = v_today then now()
                             else (v_on + time '12:00') at time zone 'Europe/Paris' end
   where id = p_formality_id;
  if v.definition_key = 'SACEM_725_EDITED_WORK' then
    insert into public.master_declarations (organization_id, master_id, organism, status, declared_on, notes)
    values (v.organization_id, v.master_id, 'sacem', 'submitted', v_on, left(v_note, 2000))
    on conflict (master_id, organism) do update
      set status = 'submitted', declared_on = excluded.declared_on, notes = excluded.notes;
  end if;
  perform public.log_formality_event(v, 'formality.submitted', v_note);
end;
$$;

revoke all on function public.submit_formality(uuid, text, text, date) from public, anon;
grant execute on function public.submit_formality(uuid, text, text, date) to authenticated, service_role;

-- ------------------------------------------------------ 2. A borrowed work
create function public.add_formality_clearance(
  p_formality_id uuid, p_element text, p_work text, p_author text default null)
returns uuid
language plpgsql
security definer
set search_path to ''
as $$
declare
  v public.legal_formalities%rowtype := public.formality_for_write(p_formality_id);
  v_work text := left(nullif(btrim(coalesce(p_work, '')), ''), 300);
  v_id uuid;
begin
  -- Filed, the bulletin says what it says.
  if v.status in ('submitted', 'processing', 'rejected') then
    raise exception 'formality_submitted' using errcode = 'P0001';
  end if;
  if v_work is null then raise exception 'formality_work_required' using errcode = 'P0001'; end if;
  if p_element is null or p_element not in ('topline', 'sample', 'interpolation', 'cover', 'other') then
    raise exception 'formality_element_invalid' using errcode = 'P0001';
  end if;
  insert into public.legal_clearances
    (organization_id, project_id, master_id, element, work, author, created_by)
  values (v.organization_id, v.project_id, v.master_id, p_element, v_work,
          left(nullif(btrim(coalesce(p_author, '')), ''), 300), public.auth_person_id())
  returning id into v_id;
  -- The bulletin waits for its authorisation: no longer ready, and a version
  -- already generated no longer holds.
  if v.status in ('document_ready', 'signatures_pending', 'ready_to_submit') then
    perform public.supersede_formality_signatures(v);
    update public.legal_formalities set status = 'collecting_data' where id = p_formality_id;
  end if;
  perform public.formality_settle(p_formality_id);
  return v_id;
end;
$$;

revoke all on function public.add_formality_clearance(uuid, text, text, text) from public, anon;
grant execute on function public.add_formality_clearance(uuid, text, text, text) to authenticated, service_role;
