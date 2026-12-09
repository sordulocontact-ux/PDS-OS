-- Le Juridique après le Dossier, lot 3 (audit du 04/12/2026, décisions de
-- Sacha du 05/12, .tickets/2026-12-04-audit-parcours/CODER.md):
--
--   1. A new nature of agreement, « Contrat d'artiste » (artist_contract), for
--      a project of its own's main artist (CONTEXTE § 10, 10 f: they had to
--      take « Licence du master » or « Autre accord »). Its contract type is
--      'artist'. The four checks and the three functions that list the
--      natures take it; nothing else changes in them.
--   2. legal_agreement_needs.typed_values: the values of a contract that no
--      source of a project gives (a deal's terms: duration, exclusivity,
--      royalties…, read from {{deal.*}}), written by the project's team in the
--      contract itself before it is generated (set_legal_agreement_value). A
--      « Contrat d'artiste » said « Durée manque » with no gesture: an
--      impasse. Only deal.* fields, only before generation; an empty value
--      takes the field out. The generated contract keeps what it was given
--      (generate_legal_contract unchanged).
--   3. contact_legal_details moves the projects that read it (trigger
--      zz_project_live_details): a fiche validated (review_legal_form) wrote
--      the person's details, a table of no project, so the project's views and
--      kept answers (lib/projects/request-cache.ts) served the details of
--      before for up to 5 minutes: the cheffe de projet saw the address and the
--      civil name « missing » just after « Valider la fiche » (seen 05/12).

-- 1 ------------------------------------------------------------------------------------------
alter table public.legal_agreement_needs drop constraint legal_agreement_needs_nature_check;
alter table public.legal_agreement_needs add constraint legal_agreement_needs_nature_check
  check (agreement_nature is null or agreement_nature in
         ('licence', 'coproduction', 'participation', 'instrumental_licence',
          'artist_contract', 'other'));
alter table public.legal_agreement_decisions drop constraint legal_agreement_decisions_nature_check;
alter table public.legal_agreement_decisions add constraint legal_agreement_decisions_nature_check
  check (nature is null or nature in
         ('licence', 'coproduction', 'participation', 'instrumental_licence',
          'artist_contract', 'other'));
alter table public.legal_project_rules drop constraint legal_project_rules_artist_nature_check;
alter table public.legal_project_rules add constraint legal_project_rules_artist_nature_check
  check (artist_nature is null or artist_nature in
         ('licence', 'coproduction', 'participation', 'instrumental_licence',
          'artist_contract', 'other'));
alter table public.legal_project_rules drop constraint legal_project_rules_beatmaker_nature_check;
alter table public.legal_project_rules add constraint legal_project_rules_beatmaker_nature_check
  check (beatmaker_nature is null or beatmaker_nature in
         ('licence', 'coproduction', 'participation', 'instrumental_licence',
          'artist_contract', 'other'));

CREATE OR REPLACE FUNCTION public.agreement_nature_contract_type(p_nature text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select case p_nature
           when 'licence' then 'license'
           when 'instrumental_licence' then 'license'
           when 'coproduction' then 'coproduction'
           when 'participation' then 'artist'
           when 'artist_contract' then 'artist'
           else 'other'
         end;
$function$
;

CREATE OR REPLACE FUNCTION public.decide_legal_agreement(p_project_id uuid, p_person_key text, p_contact_id uuid, p_roles text[], p_decision text, p_nature text, p_reason text, p_template_id uuid, p_fee_cents bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_org uuid;
  v_me uuid := public.auth_person_id();
  v_key text := btrim(coalesce(p_person_key, ''));
  v_nature text := case when p_decision = 'agreement' then p_nature end;
  v_reason text := case when p_decision = 'not_needed'
                        then nullif(btrim(coalesce(p_reason, '')), '') end;
  v_roles text[] := coalesce(p_roles, '{}');
  v_template public.contract_templates%rowtype;
  v_type text;
begin
  select organization_id into v_org from public.projects where id = p_project_id;
  if v_org is null or v_me is null
     or not public.has_permission(v_org, 'manage_legal')
     or not public.can_see_project(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_key = '' or char_length(v_key) > 400
     or p_decision is null or p_decision not in ('to_confirm', 'not_needed', 'agreement') then
    raise exception 'decision_invalid' using errcode = '22023';
  end if;
  if p_decision = 'agreement' and (v_nature is null or v_nature not in
       ('licence', 'coproduction', 'participation', 'instrumental_licence', 'artist_contract', 'other')) then
    raise exception 'agreement_nature_invalid' using errcode = '22023';
  end if;
  if p_decision = 'not_needed' then
    -- With why, never « déjà payé » alone (JUR-12), as approve_contract_mapping.
    if v_reason is null then
      raise exception 'mapping_reason_required';
    end if;
    if public.reason_only_paid(v_reason) then
      raise exception 'mapping_reason_only_paid';
    end if;
  end if;
  if p_fee_cents is not null and (p_fee_cents <= 0 or p_fee_cents > 100000000) then
    raise exception 'decision_invalid' using errcode = '22023';
  end if;
  if p_contact_id is not null and not exists (
       select 1 from public.network_contacts
        where id = p_contact_id and organization_id = v_org) then
    raise exception 'mapping_contact_invalid';
  end if;

  -- One decision of a person at a time.
  perform pg_advisory_xact_lock(hashtextextended(p_project_id::text || v_key, 0));

  -- A generated contract is fixed: its decision is no longer changed.
  if p_contact_id is not null and exists (
       select 1 from public.legal_agreement_needs
        where project_id = p_project_id and contact_id = p_contact_id
          and contract_id is not null) then
    raise exception 'agreement_already_generated';
  end if;

  if p_decision = 'agreement' and p_template_id is not null then
    select * into v_template from public.contract_templates
     where id = p_template_id and organization_id = v_org;
    if not found or v_template.status <> 'validated' then
      raise exception 'mapping_template_not_validated';
    end if;
    if not (v_template.roles && v_roles) then
      raise exception 'mapping_template_incompatible';
    end if;
  end if;

  insert into public.legal_agreement_decisions
    (organization_id, project_id, person_key, contact_id, decision, nature, reason,
     decided_by, decided_at)
  values (v_org, p_project_id, v_key, p_contact_id, p_decision, v_nature,
          left(v_reason, 1000), v_me, now())
  on conflict (project_id, person_key) do update
    set contact_id = excluded.contact_id, decision = excluded.decision,
        nature = excluded.nature, reason = excluded.reason,
        decided_by = excluded.decided_by, decided_at = excluded.decided_at;

  if p_contact_id is null then
    return;
  end if;

  if p_decision = 'not_needed' then
    delete from public.legal_agreement_needs
     where project_id = p_project_id and contact_id = p_contact_id;
    insert into public.legal_no_agreement_reasons
      (organization_id, project_id, contact_id, reason, decided_by)
    values (v_org, p_project_id, p_contact_id, left(v_reason, 1000), v_me)
    on conflict (project_id, contact_id) do update
      set reason = excluded.reason, decided_by = excluded.decided_by, decided_at = now();
    return;
  end if;

  delete from public.legal_no_agreement_reasons
   where project_id = p_project_id and contact_id = p_contact_id;

  if p_decision = 'to_confirm' then
    delete from public.legal_agreement_needs
     where project_id = p_project_id and contact_id = p_contact_id;
    return;
  end if;

  v_type := coalesce(v_template.type, public.agreement_nature_contract_type(v_nature));
  insert into public.legal_agreement_needs
    (organization_id, project_id, contact_id, roles, contract_type, template_id,
     fee_cents, agreement_nature, approved_by, approved_at)
  values (v_org, p_project_id, p_contact_id, v_roles, v_type, v_template.id, p_fee_cents,
          v_nature, v_me, now())
  on conflict (project_id, contact_id) do update
    set roles = excluded.roles, contract_type = excluded.contract_type,
        template_id = excluded.template_id, fee_cents = excluded.fee_cents,
        agreement_nature = excluded.agreement_nature,
        approved_by = excluded.approved_by, approved_at = excluded.approved_at;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.set_legal_project_rules(p_project_id uuid, p_sacem_managed_outside boolean, p_artist_nature text, p_beatmaker_nature text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_org uuid;
  v_me uuid := public.auth_person_id();
begin
  select organization_id into v_org from public.projects where id = p_project_id;
  if v_org is null or v_me is null
     or not public.has_permission(v_org, 'manage_legal')
     or not public.can_see_project(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if (p_artist_nature is not null and p_artist_nature not in
        ('licence', 'coproduction', 'participation', 'instrumental_licence', 'artist_contract', 'other'))
     or (p_beatmaker_nature is not null and p_beatmaker_nature not in
        ('licence', 'coproduction', 'participation', 'instrumental_licence', 'artist_contract', 'other')) then
    raise exception 'agreement_nature_invalid' using errcode = '22023';
  end if;
  insert into public.legal_project_rules
    (project_id, organization_id, sacem_managed_outside, artist_nature, beatmaker_nature,
     updated_by, updated_at)
  values (p_project_id, v_org, p_sacem_managed_outside, p_artist_nature, p_beatmaker_nature,
          v_me, now())
  on conflict (project_id) do update
    set sacem_managed_outside = excluded.sacem_managed_outside,
        artist_nature = excluded.artist_nature,
        beatmaker_nature = excluded.beatmaker_nature,
        updated_by = excluded.updated_by, updated_at = excluded.updated_at;
  perform public.legal_tick_tasks(array[p_project_id]);
end;
$function$
;

-- 2 ------------------------------------------------------------------------------------------
alter table public.legal_agreement_needs
  add column typed_values jsonb not null default '{}'::jsonb;
alter table public.legal_agreement_needs add constraint legal_agreement_needs_typed_values_check
  check (jsonb_typeof(typed_values) = 'object');

create function public.set_legal_agreement_value(p_need_id uuid, p_field text, p_value text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_need public.legal_agreement_needs%rowtype;
  v_value text := nullif(btrim(coalesce(p_value, '')), '');
begin
  select * into v_need from public.legal_agreement_needs where id = p_need_id for update;
  -- Same rights as the fee of an agreement (approve_contract_mapping).
  if not found or public.auth_person_id() is null
     or not public.has_permission(v_need.organization_id, 'manage_legal')
     or not public.can_see_project(v_need.project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_need.contract_id is not null then
    raise exception 'agreement_already_generated';
  end if;
  -- Only what no source of a project gives: a deal's terms.
  if p_field is null or p_field !~ '^deal\.[a-z_]{1,40}$' then
    raise exception 'contract_field_invalid' using errcode = '22023';
  end if;
  if char_length(coalesce(v_value, '')) > 2000 then
    raise exception 'contract_value_too_long' using errcode = '22023';
  end if;
  update public.legal_agreement_needs
     set typed_values = case when v_value is null then typed_values - p_field
                             else typed_values || jsonb_build_object(p_field, v_value) end
   where id = p_need_id;
end;
$$;
revoke execute on function public.set_legal_agreement_value(uuid, text, text) from public, anon;
grant execute on function public.set_legal_agreement_value(uuid, text, text) to authenticated;

-- 3 ------------------------------------------------------------------------------------------
create function public.project_live_contact_details()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_contact uuid := (case when tg_op = 'DELETE' then old.contact_id else new.contact_id end);
  v_artist uuid;
  v_name text;
  v_projects uuid[];
  v_project uuid;
  v_done text := coalesce(current_setting('pds.live_bumped', true), '');
  v_key text;
begin
  select nc.artist_id, nc.name into v_artist, v_name
    from public.network_contacts nc where nc.id = v_contact;
  -- The projects that read the contact (project_live_tick, mode 'contact').
  select array_agg(distinct s.project_id) into v_projects from (
    select pm.project_id from public.project_masters pm
      join public.master_artists ma on ma.master_id = pm.master_id
     where v_artist is not null and ma.artist_id = v_artist
    union
    select tp.project_id from public.title_participations tp
     where (v_artist is not null and tp.artist_id = v_artist) or tp.contact_id = v_contact
    union
    select p.id from public.projects p where v_artist is not null and p.artist_id = v_artist
    union
    select pm.project_id from public.project_masters pm
      join public.master_contributors mc on mc.master_id = pm.master_id
     where mc.contact_id = v_contact
        or (mc.contact_id is null and v_name is not null
            and public.legal_name_key(mc.name) = public.legal_name_key(v_name))
    union
    select l.project_id from public.legal_project_contacts l where l.contact_id = v_contact
    union
    select f.project_id from public.legal_forms f
     where f.contact_id = v_contact and f.project_id is not null
    union
    select n.project_id from public.legal_agreement_needs n where n.contact_id = v_contact
  ) s;

  foreach v_project in array coalesce(v_projects, array[]::uuid[]) loop
    continue when v_project is null;
    v_key := v_project::text || ':' || tg_table_name || ',';
    continue when position(v_key in v_done) > 0;
    perform public.project_live_bump(
      v_project, tg_table_name::text,
      position(v_project::text || ',' in v_done) = 0);
    v_done := v_done || v_project::text || ',' || v_key;
    perform set_config('pds.live_bumped', v_done, true);
  end loop;
  return null;
end;
$$;
revoke execute on function public.project_live_contact_details() from public, anon, authenticated;

drop trigger if exists zz_project_live_details on public.contact_legal_details;
create trigger zz_project_live_details
  after insert or update or delete on public.contact_legal_details
  for each row execute function public.project_live_contact_details();
