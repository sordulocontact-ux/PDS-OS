-- Retours d'Ibé « PDS MIC 3 » (15/11/2026), sujets 04 et 05: the legal frame of a
-- project read title by title. The common choices are said once for the project,
-- then only the exceptions title by title.
--
-- 1. legal_project_rules: one row per project, written by set_legal_project_rules.
--    - sacem_managed_outside: « Dépôt SACEM géré hors PDS » (true: a third party
--      declares the titles, PDS follows; false: PDS declares them; null: not said,
--      each title is « À confirmer »);
--    - artist_nature / beatmaker_nature: the nature of agreement proposed by
--      default for a guest artist and for a beatmaker (compositeur·rice), one of
--      the natures of 20261128190101 (licence, coproduction, participation,
--      instrumental_licence, other).
-- 2. legal_sacem_titles: a title's exception to the project's SACEM rule, written
--    by set_legal_sacem_title (null declaration = back to the project's rule). « Une
--    déclaration SACEM est-elle à prévoir pour ce titre ? » yes / no / to_confirm;
--    if yes, who declares it (pds / third_party, with the third party's name) and
--    whether it is still to do or already done. PDS's editorial role is not kept
--    here: it is read from the title's publishers (splits, answers), apart from the
--    decision to declare.
-- 3. legal_title_sacem(project, title): the title's SACEM as it applies — its
--    exception, else the project's rule; a declaration the SACEM confirmed
--    (master_declarations) is done. Mirrored by lib/legal/sacem-titles.ts.
-- 4. legal_plan_item_done: the SACEM item of a title (formality) is also done when
--    the title needs no declaration or its declaration is already done; the
--    clarification « sacem:<title> » is done once the title's SACEM is decided.
--    Each write ticks the tasks of the plan at once.

-- 1 ------------------------------------------------------------------------------------------
create table public.legal_project_rules (
  project_id uuid primary key,
  organization_id uuid not null,
  sacem_managed_outside boolean,
  artist_nature text,
  beatmaker_nature text,
  updated_by uuid not null references public.people (id),
  updated_at timestamptz not null default now(),
  constraint legal_project_rules_artist_nature_check
    check (artist_nature is null or artist_nature in
           ('licence', 'coproduction', 'participation', 'instrumental_licence', 'other')),
  constraint legal_project_rules_beatmaker_nature_check
    check (beatmaker_nature is null or beatmaker_nature in
           ('licence', 'coproduction', 'participation', 'instrumental_licence', 'other')),
  constraint legal_project_rules_project_same_org foreign key (project_id, organization_id)
    references public.projects (id, organization_id) on delete cascade
);

comment on table public.legal_project_rules is
  'PDS MIC 3 (04, 05): the common legal choices of a project, said once (set_legal_project_rules): SACEM handled outside PDS or not, default natures of agreement for a guest artist and a beatmaker.';

alter table public.legal_project_rules enable row level security;
alter table public.legal_project_rules force row level security;
revoke all on table public.legal_project_rules from anon, authenticated;
grant select on public.legal_project_rules to authenticated;
create policy legal_project_rules_select on public.legal_project_rules
  for select to authenticated
  using (public.has_permission(organization_id, 'manage_legal')
         and public.can_see_project(project_id));

create trigger zz_project_live after insert or update or delete on public.legal_project_rules
  for each row execute function public.project_live_tick('project');

-- 2 ------------------------------------------------------------------------------------------
create table public.legal_sacem_titles (
  project_id uuid not null,
  master_id uuid not null,
  organization_id uuid not null,
  declaration text not null,
  handled_by text,
  third_party text,
  state text,
  updated_by uuid not null references public.people (id),
  updated_at timestamptz not null default now(),
  primary key (project_id, master_id),
  constraint legal_sacem_titles_declaration_check
    check (declaration in ('yes', 'no', 'to_confirm')),
  constraint legal_sacem_titles_handled_by_check
    check (handled_by is null or handled_by in ('pds', 'third_party')),
  constraint legal_sacem_titles_state_check
    check (state is null or state in ('to_do', 'done')),
  -- « Oui » says who and where it stands; « Non » and « À confirmer » say nothing more.
  constraint legal_sacem_titles_yes_check
    check (case when declaration = 'yes' then handled_by is not null and state is not null
                else handled_by is null and state is null end),
  constraint legal_sacem_titles_third_party_check
    check (third_party is null
           or (handled_by = 'third_party' and btrim(third_party) <> ''
               and char_length(third_party) <= 200)),
  constraint legal_sacem_titles_project_same_org foreign key (project_id, organization_id)
    references public.projects (id, organization_id) on delete cascade,
  constraint legal_sacem_titles_master_same_org foreign key (master_id, organization_id)
    references public.masters (id, organization_id) on delete cascade
);
create index legal_sacem_titles_master_idx on public.legal_sacem_titles (master_id);

comment on table public.legal_sacem_titles is
  'PDS MIC 3 (05): a title''s exception to the project''s SACEM rule (set_legal_sacem_title). No row: the title follows legal_project_rules.sacem_managed_outside.';

alter table public.legal_sacem_titles enable row level security;
alter table public.legal_sacem_titles force row level security;
revoke all on table public.legal_sacem_titles from anon, authenticated;
grant select on public.legal_sacem_titles to authenticated;
create policy legal_sacem_titles_select on public.legal_sacem_titles
  for select to authenticated
  using (public.has_permission(organization_id, 'manage_legal')
         and public.can_see_project(project_id));

create trigger zz_project_live after insert or update or delete on public.legal_sacem_titles
  for each row execute function public.project_live_tick('project');

-- 3 ------------------------------------------------------------------------------------------
create or replace function public.legal_title_sacem(p_project_id uuid, p_master_id uuid)
returns table (declaration text, handled_by text, state text, inherited boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_title public.legal_sacem_titles%rowtype;
  v_outside boolean;
  v_filed public.master_declarations%rowtype;
begin
  select * into v_title from public.legal_sacem_titles t
   where t.project_id = p_project_id and t.master_id = p_master_id;
  if found then
    declaration := v_title.declaration;
    handled_by := v_title.handled_by;
    state := v_title.state;
    inherited := false;
  else
    select r.sacem_managed_outside into v_outside
      from public.legal_project_rules r where r.project_id = p_project_id;
    inherited := true;
    if v_outside is null then
      declaration := 'to_confirm';
    else
      declaration := 'yes';
      handled_by := case when v_outside then 'third_party' else 'pds' end;
      state := 'to_do';
    end if;
  end if;
  -- Registered by the SACEM: done, whoever declared it.
  select * into v_filed from public.master_declarations d
   where d.master_id = p_master_id and d.organism = 'sacem' and d.status = 'confirmed';
  if found then
    handled_by := coalesce(handled_by,
                           case when v_filed.third_party is not null then 'third_party' else 'pds' end);
    declaration := 'yes';
    state := 'done';
  end if;
  return next;
end;
$$;
revoke execute on function public.legal_title_sacem(uuid, uuid) from public, anon, authenticated;

-- The project's legal rules, said once (« Règles du projet »).
create or replace function public.set_legal_project_rules(
  p_project_id uuid,
  p_sacem_managed_outside boolean,
  p_artist_nature text,
  p_beatmaker_nature text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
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
        ('licence', 'coproduction', 'participation', 'instrumental_licence', 'other'))
     or (p_beatmaker_nature is not null and p_beatmaker_nature not in
        ('licence', 'coproduction', 'participation', 'instrumental_licence', 'other')) then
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
$$;
revoke execute on function public.set_legal_project_rules(uuid, boolean, text, text) from public, anon;
grant execute on function public.set_legal_project_rules(uuid, boolean, text, text) to authenticated;

-- A title's exception to the project's SACEM rule; a null declaration removes it
-- (the title follows the project again). Only this title changes.
create or replace function public.set_legal_sacem_title(
  p_project_id uuid,
  p_master_id uuid,
  p_declaration text,
  p_handled_by text,
  p_state text,
  p_third_party text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_me uuid := public.auth_person_id();
  v_yes boolean := p_declaration = 'yes';
  v_third text := case when p_declaration = 'yes' and p_handled_by = 'third_party'
                       then nullif(btrim(coalesce(p_third_party, '')), '') end;
begin
  select organization_id into v_org from public.projects where id = p_project_id;
  if v_org is null or v_me is null
     or not public.has_permission(v_org, 'manage_legal')
     or not public.can_see_project(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not exists (select 1 from public.project_masters
                  where project_id = p_project_id and master_id = p_master_id) then
    raise exception 'title_not_in_project' using errcode = 'P0001';
  end if;
  if p_declaration is null then
    delete from public.legal_sacem_titles
     where project_id = p_project_id and master_id = p_master_id;
    perform public.legal_tick_tasks(array[p_project_id]);
    return;
  end if;
  if p_declaration not in ('yes', 'no', 'to_confirm')
     or (v_yes and (p_handled_by is null or p_handled_by not in ('pds', 'third_party')
                    or p_state is null or p_state not in ('to_do', 'done'))) then
    raise exception 'sacem_title_invalid' using errcode = '22023';
  end if;
  if char_length(coalesce(v_third, '')) > 200 then
    raise exception 'sacem_title_invalid' using errcode = '22023';
  end if;
  insert into public.legal_sacem_titles
    (project_id, master_id, organization_id, declaration, handled_by, third_party, state,
     updated_by, updated_at)
  values (p_project_id, p_master_id, v_org, p_declaration,
          case when v_yes then p_handled_by end, v_third,
          case when v_yes then p_state end, v_me, now())
  on conflict (project_id, master_id) do update
    set declaration = excluded.declaration, handled_by = excluded.handled_by,
        third_party = excluded.third_party, state = excluded.state,
        updated_by = excluded.updated_by, updated_at = excluded.updated_at;
  perform public.legal_tick_tasks(array[p_project_id]);
end;
$$;
revoke execute on function public.set_legal_sacem_title(uuid, uuid, text, text, text, text)
  from public, anon;
grant execute on function public.set_legal_sacem_title(uuid, uuid, text, text, text, text)
  to authenticated;

-- 4 ------------------------------------------------------------------------------------------
-- As 20261005005001, the formality branch extended.
create or replace function public.legal_plan_item_done(p_item public.legal_plan_items)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_item.kind
    when 'onboarding' then not exists (
      select 1 from public.master_contributors c
        join public.project_masters pm on pm.master_id = c.master_id
       where pm.project_id = p_item.project_id
         and (c.contact_id is null or not exists (
           select 1 from public.legal_forms f
            where f.project_id = p_item.project_id and f.contact_id = c.contact_id
              and f.status = 'complete')))
    when 'contract' then exists (
      select 1 from public.contracts k
        join public.contract_parties cp on cp.contract_id = k.id
        join public.master_contributors c on c.contact_id = cp.contact_id
       where k.project_id = p_item.project_id and k.status = 'signed'
         and c.id = any (p_item.credit_ids))
    when 'splits' then exists (
      select 1 from public.legal_split_versions v
        join public.legal_split_sheets s on s.id = v.sheet_id
       where s.project_id = p_item.project_id and s.master_id = p_item.master_id
         and v.status = 'confirmed')
    when 'clearance' then exists (
      select 1 from public.legal_clearances c
       where c.id::text = split_part(p_item.item_key, ':', 2) and c.status = 'cleared')
    when 'formality' then
      case when p_item.item_key like 'sacem:%' then exists (
        -- « Décider si une déclaration est à prévoir »: done once decided.
        select 1 from public.legal_title_sacem(p_item.project_id, p_item.master_id) s
         where s.declaration <> 'to_confirm')
      else exists (
        select 1 from public.master_declarations d
         where d.master_id = p_item.master_id and d.organism = 'sacem'
           and d.status = 'confirmed')
        or exists (
        select 1 from public.legal_title_sacem(p_item.project_id, p_item.master_id) s
         where s.declaration = 'no' or s.state = 'done')
      end
    else false
  end;
$$;
