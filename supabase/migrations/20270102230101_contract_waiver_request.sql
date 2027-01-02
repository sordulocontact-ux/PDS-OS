-- Dérogation de contrat demandée par la responsable du projet (test utilisateur PDS Mic du
-- 01/01/2027, accord de Sacha): she asks, the direction grants (grant_participation_waiver,
-- unchanged) or refuses with a reason. One open request per participation's contract. A waiver
-- never replaces a signed contract.

create table public.participation_waiver_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  project_id uuid not null,
  participation_id uuid not null,
  scope text not null check (scope in ('shoot', 'release')),
  reason text not null check (char_length(btrim(reason)) between 1 and 2000),
  due_on date,
  requested_by uuid not null references public.people (id),
  requested_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'granted', 'refused')),
  decided_by uuid references public.people (id),
  decided_at timestamptz,
  decision_reason text,
  constraint participation_waiver_requests_project_same_org
    foreign key (project_id, organization_id)
    references public.projects (id, organization_id),
  constraint participation_waiver_requests_participation
    foreign key (participation_id) references public.title_participations (id) on delete cascade
);

create unique index participation_waiver_requests_one_open
  on public.participation_waiver_requests (participation_id) where status = 'pending';
create index participation_waiver_requests_project_idx
  on public.participation_waiver_requests (project_id);

alter table public.participation_waiver_requests enable row level security;
alter table public.participation_waiver_requests force row level security;
revoke all on table public.participation_waiver_requests from anon, authenticated;
grant select on table public.participation_waiver_requests to authenticated;
create policy participation_waiver_requests_select on public.participation_waiver_requests
  for select to authenticated using (public.can_see_project(project_id));

select public.add_notification_kinds(array['participation_waiver_requested',
                                           'participation_waiver_refused']);

create function public.request_participation_waiver(
  p_participation_id uuid,
  p_scope text,
  p_reason text,
  p_due_on date default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_part public.title_participations%rowtype;
  v_project public.projects%rowtype;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_id uuid;
begin
  select * into v_part from public.title_participations where id = p_participation_id for update;
  if not found or not public.can_see_project(v_part.project_id) then
    raise exception 'participation_not_found' using errcode = 'P0002';
  end if;
  select * into v_project from public.projects where id = v_part.project_id;
  if not public.is_project_owner(v_project.id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not v_project.collective then
    raise exception 'not_collective' using errcode = '23514';
  end if;
  if p_scope is null or p_scope not in ('shoot', 'release') then
    raise exception 'invalid_scope' using errcode = '22023';
  end if;
  if v_reason is null then
    raise exception 'reason_required' using errcode = '23514';
  end if;
  if char_length(v_reason) > 2000 then
    raise exception 'text_too_long' using errcode = '22001';
  end if;
  if p_due_on < public.paris_today() then
    raise exception 'due_in_past' using errcode = '23514';
  end if;
  if v_part.status <> 'confirmed' then
    raise exception 'participation_not_confirmed' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.project_titles t
              where t.id = v_part.title_id and t.status = 'abandoned') then
    raise exception 'title_abandoned' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.contracts c
              where c.id = v_part.contract_id and c.status = 'signed') then
    raise exception 'contract_signed' using errcode = 'P0001';
  end if;
  if public.participation_covered(p_participation_id, p_scope) then
    raise exception 'waiver_open' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.participation_waiver_requests r
              where r.participation_id = p_participation_id and r.status = 'pending') then
    raise exception 'request_open' using errcode = 'P0001';
  end if;
  insert into public.participation_waiver_requests
    (organization_id, project_id, participation_id, scope, reason, due_on, requested_by)
  values (v_project.organization_id, v_project.id, p_participation_id, p_scope, v_reason,
          p_due_on, public.auth_person_id())
  returning id into v_id;
  perform public.notify_direction(v_project.organization_id, 'participation_waiver_requested',
    v_project.id, p_participation_id, public.auth_person_id());
  return v_id;
end;
$$;
revoke execute on function public.request_participation_waiver(uuid, text, text, date) from public, anon;
grant execute on function public.request_participation_waiver(uuid, text, text, date) to authenticated;

create function public.refuse_participation_waiver_request(p_request_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.participation_waiver_requests%rowtype;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  select * into v_row from public.participation_waiver_requests where id = p_request_id for update;
  if not found or not public.can_see_project(v_row.project_id) then
    raise exception 'request_not_found' using errcode = 'P0002';
  end if;
  if not public.has_permission(v_row.organization_id, 'validate') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_row.status <> 'pending' then
    raise exception 'request_decided' using errcode = 'P0001';
  end if;
  if v_reason is null then
    raise exception 'reason_required' using errcode = '23514';
  end if;
  if char_length(v_reason) > 2000 then
    raise exception 'text_too_long' using errcode = '22001';
  end if;
  update public.participation_waiver_requests
     set status = 'refused', decided_by = public.auth_person_id(), decided_at = now(),
         decision_reason = v_reason
   where id = p_request_id;
  perform public.notify(v_row.organization_id,
    (select owner_person_id from public.projects where id = v_row.project_id),
    'participation_waiver_refused', v_row.project_id, v_row.participation_id);
end;
$$;
revoke execute on function public.refuse_participation_waiver_request(uuid, text) from public, anon;
grant execute on function public.refuse_participation_waiver_request(uuid, text) to authenticated;

-- A waiver granted for the asked scope answers the request; grant_participation_waiver already
-- tells the owner.
create function public.participation_waiver_answers_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.participation_waiver_requests
     set status = 'granted', decided_by = new.granted_by, decided_at = now()
   where participation_id = new.participation_id and scope = new.scope and status = 'pending';
  return null;
end;
$$;
revoke execute on function public.participation_waiver_answers_request() from public, anon, authenticated;
create trigger answers_request after insert on public.participation_waivers
  for each row execute function public.participation_waiver_answers_request();

-- The project's deletion takes its requests; its pages are read again on a change.
CREATE OR REPLACE FUNCTION public.delete_project_row(p_project_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_calls uuid[];
  v_contracts uuid[];
  v_table text;
begin
  -- Business module (20261112010101): a deal's call has no project of its
  -- own; the calls of the project's deals go with the project's calls.
  select coalesce(array_agg(id), '{}') into v_calls
    from public.calls
   where project_id = p_project_id
      or deal_id in (select d.id from public.deals d where d.project_id = p_project_id);
  select coalesce(array_agg(id), '{}') into v_contracts
    from public.contracts where project_id = p_project_id;

  -- Tables of the abandoned "Cadrage intelligent" branch (04/10/2026), not
  -- created by these migrations but still present in some local databases:
  -- emptied for the project when they exist, children first.
  foreach v_table in array array['master_versions', 'master_workflows', 'brief_change_requests',
                                 'brief_versions'] loop
    if to_regclass('public.' || v_table) is not null then
      execute format('delete from public.%I where project_id = $1', v_table) using p_project_id;
    end if;
  end loop;

  -- Cadrage intelligent (20261006000101, 20261006000201): the plan names the
  -- brief (its items cascade), a deadline names a report item, a brief names
  -- its validation, so they go before those. framing_calls cascades with calls.
  delete from public.project_plans where project_id = p_project_id;
  delete from public.framing_deadlines where project_id = p_project_id;
  delete from public.framing_briefs where project_id = p_project_id;

  -- Children before parents: a NO ACTION key is checked after each
  -- statement. ON DELETE CASCADE children are left to their parent.
  delete from public.activity_events where project_id = p_project_id;
  delete from public.tasks where project_id = p_project_id;
  delete from public.budget_lines where project_id = p_project_id;
  delete from public.design_versions where project_id = p_project_id;
  delete from public.milestones where project_id = p_project_id;
  -- Projet collectif, lot 10 (20261113200101): the titles each action targets,
  -- before the actions and the titles they name.
  delete from public.deliverable_titles where project_id = p_project_id;
  delete from public.strategy_deliverables where project_id = p_project_id;
  delete from public.levers where project_id = p_project_id;
  delete from public.needs where project_id = p_project_id;
  -- Strategy (20261010000801, 20261010004001): the documents name the stage's
  -- validation (deleted below) and the recommendations name their project
  -- without a cascade; none was ever removed, so a project with a Strategy
  -- document could not be deleted (16/12/2026).
  delete from public.strategy_recommendations where project_id = p_project_id;
  delete from public.strategy_documents where project_id = p_project_id;
  delete from public.field_values where project_id = p_project_id;
  delete from public.framing_constraints where project_id = p_project_id;
  delete from public.open_points where project_id = p_project_id;
  delete from public.project_team_members where project_id = p_project_id;

  delete from public.report_items
   where report_id in (select id from public.call_reports where call_id = any (v_calls));
  delete from public.call_reports where call_id = any (v_calls);
  delete from public.transcripts where call_id = any (v_calls);
  delete from public.calls where id = any (v_calls);

  delete from public.validations
   where project_stage_id in (select id from public.project_stages
                               where project_id = p_project_id);
  delete from public.project_stages where project_id = p_project_id;

  delete from public.legal_clearances where project_id = p_project_id;
  delete from public.legal_facts where project_id = p_project_id;
  delete from public.legal_answers where project_id = p_project_id;
  delete from public.legal_intakes where project_id = p_project_id;
  delete from public.legal_plan_events where project_id = p_project_id;
  delete from public.legal_plan_items where project_id = p_project_id;
  delete from public.legal_plans where project_id = p_project_id;
  delete from public.legal_form_submissions where project_id = p_project_id;
  delete from public.legal_forms where project_id = p_project_id;
  delete from public.legal_agreement_needs
   where project_id = p_project_id or contract_id = any (v_contracts);
  delete from public.legal_split_sheets where project_id = p_project_id;
  delete from public.legal_formalities where project_id = p_project_id;

  -- Notes (20261127180101, 20261127210101): the project's written notes and
  -- those linked to its contracts or its deals, before them.
  delete from public.notes
   where project_id = p_project_id
      or contract_id = any (v_contracts)
      or deal_id in (select d.id from public.deals d where d.project_id = p_project_id);

  delete from public.legal_clearance_contracts where contract_id = any (v_contracts);
  delete from public.financial_needs
   where project_id = p_project_id or contract_id = any (v_contracts);
  delete from public.contract_files where contract_id = any (v_contracts);
  delete from public.contract_events
   where project_id = p_project_id or contract_id = any (v_contracts);
  delete from public.contracts where id = any (v_contracts);

  delete from public.project_files where project_id = p_project_id;
  delete from public.releases where project_id = p_project_id;
  delete from public.share_links where project_id = p_project_id;
  -- Projet collectif, lot 14 (20261114130101): the title plans, after the
  -- links that name a version, before the titles they name.
  delete from public.title_release_plan_events where project_id = p_project_id;
  delete from public.title_release_plan_versions where project_id = p_project_id;
  delete from public.title_release_plans where project_id = p_project_id;
  -- The people's private pages (20261019110101).
  delete from public.project_contact_links where project_id = p_project_id;
  -- Business module (20261111230101): a project's deals (their journal and
  -- terms cascade) name its participations, so they go first.
  delete from public.deals where project_id = p_project_id;
  -- Projet collectif (20261111120101, 20261111140101): the participations
  -- name their titles, the titles hold their links (on delete restrict), so
  -- they go before the cascade takes the links. Lot 9 bis (20261114100101):
  -- the file requests name their titles too; lot 12 (20261114110101): the
  -- waivers name their participations; Ibé 18/11 (20261121210101): the
  -- contracts each title needs name their titles.
  delete from public.master_file_requests where project_id = p_project_id;
  delete from public.participation_waiver_requests where project_id = p_project_id;
  delete from public.participation_waivers where project_id = p_project_id;
  delete from public.title_contract_needs where project_id = p_project_id;
  delete from public.title_participations where project_id = p_project_id;
  delete from public.project_title_events where project_id = p_project_id;
  delete from public.project_titles where project_id = p_project_id;

  -- A contract template asked « for » the project keeps its draft but loses
  -- the request: set to null alone, the project's key would break
  -- contract_templates_requested_check (prod 01/12/2026: « PDSMIC 4 »
  -- could not be deleted, a composer's template had been asked for it).
  update public.contract_templates
     set requested_project_id = null, requested_key = null, requested_for = null
   where requested_project_id = p_project_id;

  -- Playlists (20261207100501): the platforms of a pitch and the playlists
  -- obtained, before their campaign.
  delete from public.activation_playlists where project_id = p_project_id;
  delete from public.activation_pitch_platforms where project_id = p_project_id;

  -- The rest (masters link, team, transmissions, notifications, master
  -- brief and versions…) cascades.
  delete from public.projects where id = p_project_id;
end;
$function$;


select public.attach_project_live();
drop trigger if exists zz_project_live on public.personal_tasks;
