-- Termes d'un deal, 15/12/2026 (spec PDS « négociation du deal, répartition SACEM », docs/reunions/
-- 2026-12-15-specification-sacem-pds-mic.md, and Sacha on the terms' states).
--
-- 1. No state is chosen any more: a term is written or « to define ». What confirms an agreement is the
--    counterpart's answer to the deal memo. The app writes a term with the fixed state 'pds_proposal'; the
--    column and its four values stay (the terms written before keep theirs). The accord de principe asked
--    a « confirmed » term: it now asks a written one, or no deal could reach it.
-- 2. The term `songwriting_split` is now « Droits d'auteur et édition de l'artiste »: the artist's position
--    only (its role, its PHONO points out of 100, its publisher and the editorial share, its status), the
--    rest « Non attribué ». Never more than 100 points together: refused here too, whatever the caller
--    (term_share_over). The shape is checked by lib/deals/term-rights.ts, as every term's.

create or replace function public.set_deal_term(
  p_deal_id uuid,
  p_term_key text,
  p_value jsonb,
  p_state text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_old public.deal_terms%rowtype;
  v_value jsonb := case when p_value = 'null'::jsonb then null else p_value end;
  v_given numeric;
begin
  v := public.lock_deal_for_write(p_deal_id);
  if p_term_key is null or p_term_key !~ '^[a-z][a-z0-9_]{0,39}$' then
    raise exception 'invalid_term' using errcode = '22023';
  end if;
  if p_state is null
     or p_state not in ('pds_proposal', 'counter_proposal', 'confirmed', 'to_define') then
    raise exception 'invalid_state' using errcode = '22023';
  end if;
  if p_state = 'to_define' then
    v_value := null;
  elsif v_value is null then
    raise exception 'term_value_required' using errcode = '22023';
  end if;
  if v_value is not null and octet_length(v_value::text) > 4000 then
    raise exception 'text_too_long' using errcode = '22023';
  end if;
  -- The artist's rights: its creator and editorial shares, in units (1 000 000 = 100 points).
  if p_term_key = 'songwriting_split' and v_value is not null and v_value ? 'creatorUnits' then
    v_given := coalesce(case when jsonb_typeof(v_value -> 'creatorUnits') = 'number'
                             then (v_value ->> 'creatorUnits')::numeric end, 0)
             + coalesce(case when jsonb_typeof(v_value -> 'publisherUnits') = 'number'
                             then (v_value ->> 'publisherUnits')::numeric end, 0);
    if v_given > 1000000 then
      raise exception 'term_share_over' using errcode = '22023';
    end if;
  end if;

  select * into v_old from public.deal_terms
   where deal_id = p_deal_id and term_key = p_term_key for update;
  if found and v_old.value is not distinct from v_value and v_old.state = p_state then
    raise exception 'term_unchanged' using errcode = 'P0001';
  end if;
  if not found and p_state = 'to_define' then
    raise exception 'term_unchanged' using errcode = 'P0001';
  end if;

  insert into public.deal_terms
    (organization_id, deal_id, term_key, value, state, changed_by, changed_at)
  values (v.organization_id, p_deal_id, p_term_key, v_value, p_state,
          public.auth_person_id(), now())
  on conflict (deal_id, term_key) do update
    set value = excluded.value,
        state = excluded.state,
        changed_by = excluded.changed_by,
        changed_at = excluded.changed_at;

  perform public.log_deal_event(v, 'term', null, null, null,
    jsonb_build_object('key', p_term_key, 'value', v_value, 'state', p_state,
                       'from_value', v_old.value, 'from_state', v_old.state));
end;
$$;
revoke execute on function public.set_deal_term(uuid, text, jsonb, text) from public, anon;
grant execute on function public.set_deal_term(uuid, text, jsonb, text) to authenticated;

-- set_deal_stage as of 20261121140101, the accord de principe after a written term (not a confirmed one).
create or replace function public.set_deal_stage(
  p_deal_id uuid,
  p_stage text,
  p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_from text;
  v_note text := public.clean_deal_text(p_note, 2000);
  v_director boolean;
  v_agreement text;
begin
  v := public.lock_deal_for_write(p_deal_id);
  if p_stage is null
     or p_stage not in ('to_contact', 'call_planned', 'negotiation', 'agreement',
                        'contracting', 'signed') then
    raise exception 'invalid_stage' using errcode = '22023';
  end if;
  if p_stage = v.stage then
    raise exception 'stage_unchanged' using errcode = 'P0001';
  end if;
  v_from := v.stage;
  v_director := public.has_permission(v.organization_id, 'validate');

  v_agreement := case p_stage
    when 'agreement' then case when v_director then 'validated' else 'pending' end
    when 'contracting' then v.agreement_status
    when 'signed' then v.agreement_status
    else null
  end;
  if p_stage = 'agreement'
     and not exists (select 1 from public.deal_terms t
                      where t.deal_id = v.id and t.state <> 'to_define') then
    raise exception 'agreement_needs_terms' using errcode = 'P0001';
  end if;
  -- A negotiation follows a call that took place (Sacha 21/11/2026).
  if p_stage = 'negotiation'
     and not exists (select 1 from public.calls c
                      where c.deal_id = v.id and c.occurred_at <= now()) then
    raise exception 'negotiation_needs_call' using errcode = 'P0001';
  end if;
  if p_stage = 'contracting' and v.agreement_status is distinct from 'validated' then
    raise exception 'agreement_not_validated' using errcode = 'P0001';
  end if;
  if p_stage = 'signed' and v_from <> 'contracting' then
    raise exception 'not_contracting' using errcode = 'P0001';
  end if;
  if p_stage = 'signed'
     and not exists (select 1 from public.contracts c
                      where c.id = public.deal_contract_id(v) and c.status = 'signed') then
    raise exception 'contract_not_signed' using errcode = 'P0001';
  end if;

  update public.deals
     set stage = p_stage,
         agreement_status = v_agreement,
         agreement_decided_by = case when p_stage = 'agreement' and v_director
                                     then public.auth_person_id()
                                     when v_agreement is null then null
                                     else agreement_decided_by end,
         agreement_decided_at = case when p_stage = 'agreement' and v_director then now()
                                     when v_agreement is null then null
                                     else agreement_decided_at end,
         stage_changed_by = public.auth_person_id(),
         stage_changed_at = now()
   where id = p_deal_id
  returning * into v;
  perform public.log_deal_event(v, 'stage', v_from, p_stage, v_note,
    case when p_stage = 'agreement' then jsonb_build_object('agreement', v_agreement)
         else '{}'::jsonb end);
end;
$$;
