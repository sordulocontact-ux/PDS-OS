-- Retours d'Ibé « PDS MIC 3 » (15/11/2026), sujets 08 et 09: each person's
-- contractual decision is saved alone and at once, never kept in the browser
-- until the whole project is confirmed; the fiche and the decision are two
-- separate things; a fiche is never « envoyée » without a real link.
--
-- 1. The nature of an agreement, one notion for the whole app (reused by the
--    confirmation by title and the Cadrage): licence (of the master),
--    coproduction, participation (participation / featuring),
--    instrumental_licence (licence to exploit the instrumental, the
--    beatmaker's case), other. Chosen without any contract template: the
--    template is chosen later, to draft.
-- 2. legal_agreement_decisions: one decision per person of a project, by the
--    person's key (lib/legal/forms/people.ts), with or without a Réseau
--    contact: « à confirmer », « pas d'accord nécessaire » (with why) or an
--    agreement of a nature. Written by decide_legal_agreement only. A person
--    with a contact keeps their need (legal_agreement_needs) or their reason
--    (legal_no_agreement_reasons) in step, the tables every other reader uses.
-- 3. decide_legal_agreement: one person, saved at once (manage_legal on a
--    project seen, as approve_contract_mapping). A generated contract is
--    never changed. No project-wide approval is logged: that stays the
--    « Vérifier les décisions du projet » of approve_contract_mapping.
-- 4. set_legal_form_state: « sent » refused while the person has no active
--    page link on the project (project_contact_links), the real URL they
--    open (« Marquer la fiche comme envoyée » without a link, recette 09).

-- 1 ------------------------------------------------------------------------------------------
alter table public.legal_agreement_needs add column agreement_nature text;
alter table public.legal_agreement_needs add constraint legal_agreement_needs_nature_check
  check (agreement_nature is null or agreement_nature in
         ('licence', 'coproduction', 'participation', 'instrumental_licence', 'other'));

-- The contract type a need takes from its nature while no template is chosen.
create or replace function public.agreement_nature_contract_type(p_nature text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_nature
           when 'licence' then 'license'
           when 'instrumental_licence' then 'license'
           when 'coproduction' then 'coproduction'
           when 'participation' then 'artist'
           else 'other'
         end;
$$;
revoke execute on function public.agreement_nature_contract_type(text) from public, anon;

-- 2 ------------------------------------------------------------------------------------------
create table public.legal_agreement_decisions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  -- The person's key in the project (formPeople): their credited name, or
  -- « contact:<id> » / « artist:<id> ».
  person_key text not null,
  contact_id uuid,
  decision text not null,
  nature text,
  reason text,
  decided_by uuid not null references public.people (id),
  decided_at timestamptz not null default now(),
  constraint legal_agreement_decisions_key_check
    check (char_length(person_key) between 1 and 400),
  constraint legal_agreement_decisions_decision_check
    check (decision in ('to_confirm', 'not_needed', 'agreement')),
  constraint legal_agreement_decisions_nature_check
    check (nature is null or nature in
           ('licence', 'coproduction', 'participation', 'instrumental_licence', 'other')),
  -- An agreement has its nature; nothing else has one.
  constraint legal_agreement_decisions_nature_required
    check ((decision = 'agreement') = (nature is not null)),
  -- « Pas d'accord nécessaire » says why; nothing else keeps a reason.
  constraint legal_agreement_decisions_reason_required
    check ((decision = 'not_needed') = (reason is not null)
           and (reason is null or (btrim(reason) <> '' and char_length(reason) <= 1000))),
  constraint legal_agreement_decisions_person_key unique (project_id, person_key),
  constraint legal_agreement_decisions_project_same_org foreign key (project_id, organization_id)
    references public.projects (id, organization_id) on delete cascade,
  constraint legal_agreement_decisions_contact_same_org foreign key (contact_id, organization_id)
    references public.network_contacts (id, organization_id) on delete cascade
);
create index legal_agreement_decisions_contact_idx
  on public.legal_agreement_decisions (contact_id);

comment on table public.legal_agreement_decisions is
  'PDS MIC 3 (08, 09): the contractual decision of each person of a project, saved alone (decide_legal_agreement). With a contact, legal_agreement_needs / legal_no_agreement_reasons are kept in step.';

alter table public.legal_agreement_decisions enable row level security;
alter table public.legal_agreement_decisions force row level security;
revoke all on table public.legal_agreement_decisions from anon, authenticated;
grant select on public.legal_agreement_decisions to authenticated;
create policy legal_agreement_decisions_select on public.legal_agreement_decisions
  for select to authenticated
  using (public.has_permission(organization_id, 'manage_legal')
         and public.can_see_project(project_id));

-- 3 ------------------------------------------------------------------------------------------
create or replace function public.decide_legal_agreement(
  p_project_id uuid,
  p_person_key text,
  p_contact_id uuid,
  p_roles text[],
  p_decision text,
  p_nature text,
  p_reason text,
  p_template_id uuid,
  p_fee_cents bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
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
       ('licence', 'coproduction', 'participation', 'instrumental_licence', 'other')) then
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
$$;
revoke execute on function public.decide_legal_agreement(uuid, text, uuid, text[], text, text, text, uuid, bigint)
  from public, anon;
grant execute on function public.decide_legal_agreement(uuid, text, uuid, text[], text, text, text, uuid, bigint)
  to authenticated;

-- 4 ------------------------------------------------------------------------------------------
-- Same transitions as 20261019090301; « sent » now needs the person's page
-- link, active, on this project.
create or replace function public.set_legal_form_state(p_form_id uuid, p_state text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_form public.legal_forms%rowtype;
begin
  select * into v_form from public.legal_forms where id = p_form_id for update;
  if not found
     or not public.has_permission(v_form.organization_id, 'manage_legal')
     or not public.can_see_project(v_form.project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_state = 'sent' and v_form.status = 'link_generated' then
    if not exists (
         select 1 from public.project_contact_links l
          where l.project_id = v_form.project_id and l.contact_id = v_form.contact_id
            and l.revoked_at is null and l.expires_at > now()) then
      raise exception 'legal_form_link_missing' using errcode = 'P0001';
    end if;
    update public.legal_forms
       set status = 'sent', sent_at = now(), sent_by = public.auth_person_id()
     where id = p_form_id;
  elsif p_state = 'revoked' and v_form.status in ('link_generated', 'sent', 'action_required') then
    update public.legal_forms
       set status = 'revoked', revoked_at = now(), revoked_by = public.auth_person_id(),
           link_sealed = null
     where id = p_form_id;
  else
    raise exception 'legal_form_state_invalid' using errcode = 'P0001';
  end if;
end;
$$;
revoke execute on function public.set_legal_form_state(uuid, text) from public, anon;
grant execute on function public.set_legal_form_state(uuid, text) to authenticated;

-- The decisions follow the project's version (Realtime, view caches).
select public.attach_project_live();
