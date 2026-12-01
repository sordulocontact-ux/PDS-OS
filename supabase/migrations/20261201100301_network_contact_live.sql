-- Fiches « BOBYTO » (Sacha, 01/12/2026, after the meeting of 30/11 with Ibé):
-- an artist added to the Réseau from the Juridique (« Ajouter au Réseau »)
-- still showed « Pas dans le Réseau » for up to 5 minutes. A contact is no
-- table of a project, so its write moved no project's version and the
-- project's views (lib/projects/version-cache.ts) kept their state until
-- their 5-minute TTL; adding the artist again made a second contact for the
-- same artist page, and the Juridique then read one or the other (one map
-- entry per artist), its fiche « missing » on the one without it.
--
--   1. project_live_tick gets a 'contact' mode, and network_contacts its
--      zz_project_live trigger: a contact written moves the version of every
--      project that reads it (see the mode), its table stamped, so the
--      Juridique, the Master and their journeys are read again at once and
--      the open page refreshes (ProjectLive).
--   2. One active contact per catalog artist (« the catalog artist this
--      contact stands for », 20260929000101): a second one is refused
--      (network_artist_taken). A trigger, not a unique index: the duplicates
--      made before stay until merged by hand.
--
-- project_live_tick otherwise unchanged from 20261127190101.

-- 1 ------------------------------------------------------------------------------------------
create or replace function public.project_live_tick()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
  -- The row before an update (the 'contact' mode), else nothing.
  v_old jsonb := case when tg_op = 'UPDATE' then to_jsonb(old) end;
  v_projects uuid[];
  v_project uuid;
  v_done text := coalesce(current_setting('pds.live_bumped', true), '');
  v_key text;
begin
  case tg_argv[0]
    when 'project' then
      v_project := (v_row ->> 'project_id')::uuid;
      if v_project is null and v_row ? 'contract_id' then
        select c.project_id into v_project from public.contracts c
         where c.id = (v_row ->> 'contract_id')::uuid;
      end if;
      v_projects := array[v_project];
    when 'self' then
      v_projects := array[(v_row ->> 'id')::uuid];
    when 'stage' then
      select array_agg(s.project_id) into v_projects from public.project_stages s
       where s.id = (v_row ->> 'project_stage_id')::uuid;
    when 'call' then
      select array_agg(c.project_id) into v_projects from public.calls c
       where c.id = (v_row ->> 'call_id')::uuid;
    when 'master' then
      select array_agg(pm.project_id) into v_projects from public.project_masters pm
       where pm.master_id = (v_row ->> 'master_id')::uuid;
    when 'master_self' then
      select array_agg(pm.project_id) into v_projects from public.project_masters pm
       where pm.master_id = (v_row ->> 'id')::uuid;
    when 'clearance' then
      select array_agg(c.project_id) into v_projects from public.legal_clearances c
       where c.id = (v_row ->> 'clearance_id')::uuid;
    when 'formality' then
      select array_agg(f.project_id) into v_projects from public.legal_formalities f
       where f.id = (v_row ->> 'formality_id')::uuid;
    when 'split_sheet' then
      select array_agg(s.project_id) into v_projects from public.legal_split_sheets s
       where s.id = (v_row ->> 'sheet_id')::uuid;
    when 'split_version' then
      select array_agg(s.project_id) into v_projects
        from public.legal_split_versions v
        join public.legal_split_sheets s on s.id = v.sheet_id
       where v.id = (v_row ->> 'version_id')::uuid;
    when 'contract' then
      select array_agg(c.project_id) into v_projects from public.contracts c
       where c.id = (v_row ->> 'contract_id')::uuid;
    when 'strategy_document' then
      select array_agg(d.project_id) into v_projects from public.strategy_documents d
       where d.id = (v_row ->> 'document_id')::uuid;
    when 'contact' then
      -- A contact of the Réseau (20261201100301): the projects that read it,
      -- as its catalog artist (a title's artist or guest, the project's
      -- artist), as itself (a credit, a guest's contact, a person of the
      -- Juridique, a fiche) or as a namesake of an unlinked credit. Before
      -- and after an update, so a link moved leaves no project behind.
      select array_agg(distinct s.project_id) into v_projects from (
        select pm.project_id from public.project_masters pm
          join public.master_artists ma on ma.master_id = pm.master_id
         where ma.artist_id in ((v_row ->> 'artist_id')::uuid, (v_old ->> 'artist_id')::uuid)
        union
        select tp.project_id from public.title_participations tp
         where tp.artist_id in ((v_row ->> 'artist_id')::uuid, (v_old ->> 'artist_id')::uuid)
            or tp.contact_id = (v_row ->> 'id')::uuid
        union
        select p.id from public.projects p
         where p.artist_id in ((v_row ->> 'artist_id')::uuid, (v_old ->> 'artist_id')::uuid)
        union
        select pm.project_id from public.project_masters pm
          join public.master_contributors mc on mc.master_id = pm.master_id
         where mc.contact_id = (v_row ->> 'id')::uuid
            or (mc.contact_id is null
                and public.legal_name_key(mc.name)
                    in (public.legal_name_key(v_row ->> 'name'), public.legal_name_key(v_old ->> 'name')))
        union
        select l.project_id from public.legal_project_contacts l
         where l.contact_id = (v_row ->> 'id')::uuid
        union
        select f.project_id from public.legal_forms f
         where f.contact_id = (v_row ->> 'id')::uuid and f.project_id is not null
      ) s;
    else
      v_projects := null;
  end case;

  -- One version per project and transaction (`<project>,`), each table of
  -- it stamped once (`<project>:<table>,`).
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

drop trigger if exists zz_project_live on public.network_contacts;
create trigger zz_project_live
  after insert or update or delete on public.network_contacts
  for each row execute function public.project_live_tick('contact');

-- 2 ------------------------------------------------------------------------------------------
create or replace function public.network_contacts_one_per_artist()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Private contacts included: the check reads every contact (definer).
  if new.artist_id is not null and new.archived_at is null
     and exists (select 1 from public.network_contacts c
                  where c.organization_id = new.organization_id
                    and c.artist_id = new.artist_id
                    and c.archived_at is null
                    and c.id <> new.id) then
    raise exception 'network_artist_taken' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke execute on function public.network_contacts_one_per_artist() from public, anon, authenticated;

drop trigger if exists network_contacts_one_per_artist on public.network_contacts;
create trigger network_contacts_one_per_artist
  before insert or update of artist_id, archived_at on public.network_contacts
  for each row execute function public.network_contacts_one_per_artist();
