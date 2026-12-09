-- Playlists : un parcours refait (Sacha, 07/12/2026, proto du parcours Marketing validé).
-- On ne vise pas une playlist éditoriale : on dépose un pitch par plateforme (Spotify for
-- Artists, au moins 7 jours avant la sortie ; Deezer par le distributeur, 7 jours avant ;
-- Apple Music par le distributeur, sans délai officiel ; Amazon Music for Artists) et son
-- équipe choisit. Un curateur indépendant ne peut ajouter qu'un titre déjà sorti.
-- Ce qui existait est réutilisé : le texte du pitch = le message « pitch » sans cible de la
-- campagne (activation_messages), les curateurs = ses cibles (activation_targets), l'envoi
-- à un curateur = un message par cible. Ce qui manque passe ici : les plateformes choisies
-- et leur dépôt déclaré, la réponse d'un curateur, les playlists obtenues.
-- PDS OS ne dépose rien lui-même : il garde la déclaration (date et auteur).

-- 1. Les plateformes d'un pitch et leur dépôt ------------------------------------------
create table public.activation_pitch_platforms (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  activation_id uuid not null references public.marketing_activations (id) on delete cascade,
  platform text not null
    constraint activation_pitch_platforms_platform_check
      check (platform in ('spotify', 'apple_music', 'deezer', 'amazon_music')),
  deposited_at timestamptz,
  deposited_by uuid references public.people (id),
  created_by uuid references public.people (id),
  created_at timestamptz not null default now(),
  constraint activation_pitch_platforms_unique unique (activation_id, platform),
  constraint activation_pitch_platforms_deposit_check
    check ((deposited_at is null) = (deposited_by is null))
);
create index activation_pitch_platforms_project_idx on public.activation_pitch_platforms (project_id);
create trigger a_fill before insert on public.activation_pitch_platforms
  for each row execute function public.activation_child_fill();
alter table public.activation_pitch_platforms enable row level security;
alter table public.activation_pitch_platforms force row level security;
revoke all on table public.activation_pitch_platforms from anon, authenticated;
grant select on public.activation_pitch_platforms to authenticated;
create policy activation_pitch_platforms_select on public.activation_pitch_platforms
  for select to authenticated
  using (project_id = any ((select public.visible_project_ids())::uuid[]));

-- 2. Les playlists obtenues -----------------------------------------------------------
create table public.activation_playlists (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  project_id uuid not null references public.projects (id) on delete cascade,
  activation_id uuid not null references public.marketing_activations (id) on delete cascade,
  name text not null
    constraint activation_playlists_name_check check (btrim(name) <> '' and char_length(name) <= 200),
  platform text not null
    constraint activation_playlists_platform_check
      check (platform in ('spotify', 'apple_music', 'deezer', 'amazon_music', 'other')),
  added_on date not null,
  url text
    constraint activation_playlists_url_check
      check (url is null or (url ~ '^https://\S+$' and char_length(url) <= 2000)),
  -- Read by code from a Deezer link (lib/integrations/post-stats.ts), never typed.
  fans integer constraint activation_playlists_fans_check check (fans is null or fans >= 0),
  created_by uuid references public.people (id),
  created_at timestamptz not null default now()
);
create index activation_playlists_activation_idx on public.activation_playlists (activation_id, added_on);
create index activation_playlists_project_idx on public.activation_playlists (project_id);
create trigger a_fill before insert on public.activation_playlists
  for each row execute function public.activation_child_fill();
create trigger b_set_created_by before insert on public.activation_playlists
  for each row execute function public.set_created_by();
alter table public.activation_playlists enable row level security;
alter table public.activation_playlists force row level security;
revoke all on table public.activation_playlists from anon, authenticated;
grant select, delete on public.activation_playlists to authenticated;
grant insert (organization_id, project_id, activation_id, name, platform, added_on, url, fans)
  on public.activation_playlists to authenticated;
create policy activation_playlists_select on public.activation_playlists
  for select to authenticated
  using (project_id = any ((select public.visible_project_ids())::uuid[]));
create policy activation_playlists_insert on public.activation_playlists
  for insert to authenticated with check (public.activation_can_write(activation_id));
create policy activation_playlists_delete on public.activation_playlists
  for delete to authenticated using (public.activation_can_write(activation_id));

-- 3. La réponse d'un curateur ----------------------------------------------------------
alter table public.activation_targets
  add column replied_at timestamptz,
  add column replied_by uuid references public.people (id),
  add constraint activation_targets_replied_check check ((replied_at is null) = (replied_by is null));
grant select (replied_at, replied_by) on public.activation_targets to authenticated;

-- 4. Les gestes, par fonctions --------------------------------------------------------
create function public.pitch_activation_for_write(p_activation_id uuid)
returns public.marketing_activations
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.marketing_activations%rowtype;
begin
  select * into v from public.marketing_activations where id = p_activation_id;
  if not found or not public.can_see_project(v.project_id) then
    raise exception 'activation_not_found';
  end if;
  if not public.activation_can_write(v.id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  return v;
end;
$$;
revoke execute on function public.pitch_activation_for_write(uuid) from public, anon, authenticated;

-- « Plateformes » of « Préparer le pitch »: the list replaced; a deposit declared stays.
create function public.set_pitch_platforms(p_activation_id uuid, p_platforms text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.marketing_activations%rowtype := public.pitch_activation_for_write(p_activation_id);
  v_list text[] := coalesce(p_platforms, '{}');
begin
  if v.status in ('closed', 'cancelled') then raise exception 'activation_closed'; end if;
  if not (v_list <@ array['spotify', 'apple_music', 'deezer', 'amazon_music']::text[]) then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  delete from public.activation_pitch_platforms
   where activation_id = v.id and deposited_at is null and not (platform = any (v_list));
  insert into public.activation_pitch_platforms (organization_id, project_id, activation_id, platform, created_by)
  select v.organization_id, v.project_id, v.id, p, public.auth_person_id()
    from (select distinct unnest(v_list) as p) x
  on conflict (activation_id, platform) do nothing;
end;
$$;
revoke execute on function public.set_pitch_platforms(uuid, text[]) from public, anon;
grant execute on function public.set_pitch_platforms(uuid, text[]) to authenticated;

-- « Lancer la campagne »: the pitch written, at least one platform or one curator.
create function public.launch_pitch(p_activation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.marketing_activations%rowtype := public.pitch_activation_for_write(p_activation_id);
begin
  if v.status not in ('to_prepare', 'blocked') then raise exception 'invalid_transition'; end if;
  if not exists (select 1 from public.activation_messages m
                  where m.activation_id = v.id and m.target_id is null and m.kind = 'pitch'
                    and m.status <> 'cancelled' and btrim(m.body) <> '') then
    raise exception 'pitch_required' using errcode = '23514';
  end if;
  if not exists (select 1 from public.activation_pitch_platforms p where p.activation_id = v.id)
     and not exists (select 1 from public.activation_targets t
                      where t.activation_id = v.id and t.outcome is null) then
    raise exception 'pitch_destination_required' using errcode = '23514';
  end if;
  update public.marketing_activations set status = 'in_progress', status_reason = null where id = v.id;
end;
$$;
revoke execute on function public.launch_pitch(uuid) from public, anon;
grant execute on function public.launch_pitch(uuid) to authenticated;

-- « Pitch déposé »: a deposit made outside the app, declared (date and author kept).
create function public.declare_pitch_deposit(p_activation_id uuid, p_platform text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.marketing_activations%rowtype := public.pitch_activation_for_write(p_activation_id);
begin
  if v.status <> 'in_progress' then raise exception 'activation_not_launched'; end if;
  update public.activation_pitch_platforms
     set deposited_at = now(), deposited_by = public.auth_person_id()
   where activation_id = v.id and platform = p_platform and deposited_at is null;
  if not found then raise exception 'invalid_transition'; end if;
  perform public.log_activation_event(v.id, 'pitch.deposited', null, null,
    jsonb_build_object('platform', p_platform), null);
end;
$$;
revoke execute on function public.declare_pitch_deposit(uuid, text) from public, anon;
grant execute on function public.declare_pitch_deposit(uuid, text) to authenticated;

-- « Noter sa réponse »: a curator answered (date and author kept).
create function public.note_activation_target_reply(p_target_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_activation uuid;
begin
  select activation_id into v_activation from public.activation_targets where id = p_target_id;
  if v_activation is null then raise exception 'target_not_found'; end if;
  perform public.pitch_activation_for_write(v_activation);
  update public.activation_targets
     set replied_at = now(), replied_by = public.auth_person_id()
   where id = p_target_id and replied_at is null;
  if not found then raise exception 'invalid_transition'; end if;
end;
$$;
revoke execute on function public.note_activation_target_reply(uuid) from public, anon;
grant execute on function public.note_activation_target_reply(uuid) to authenticated;

-- « Clore les dépôts »: refused without any deposit nor any pitch sent to a curator.
create function public.close_pitch_deposits(p_activation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.marketing_activations%rowtype := public.pitch_activation_for_write(p_activation_id);
begin
  if v.status <> 'in_progress' then raise exception 'invalid_transition'; end if;
  if not exists (select 1 from public.activation_pitch_platforms p
                  where p.activation_id = v.id and p.deposited_at is not null)
     and not exists (select 1 from public.activation_messages m
                      where m.activation_id = v.id and m.target_id is not null
                        and m.status = 'sent_declared') then
    raise exception 'deposit_required' using errcode = '23514';
  end if;
  update public.marketing_activations set status = 'done_declared' where id = v.id;
end;
$$;
revoke execute on function public.close_pitch_deposits(uuid) from public, anon;
grant execute on function public.close_pitch_deposits(uuid) to authenticated;

select public.attach_project_live();

-- 5. Un projet supprimé emporte ses plateformes et ses playlists -------------------------
create or replace function public.delete_project_row(p_project_id uuid)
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
