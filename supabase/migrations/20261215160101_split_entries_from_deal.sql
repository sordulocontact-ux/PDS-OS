-- Spécification PDS du 15/12/2026 (docs/reunions/2026-12-15-specification-sacem-pds-mic.md,
-- § 1 question 2, § 5 et § 11 ; ticket .tickets/2026-12-15-sacem-deal-repartition, lot L2) :
-- « PO importe les lignes déjà négociées dans le deal, mais elles restent identifiables comme
-- issues du deal ». La Répartition d'un titre reprend la position de l'artiste négociée dans
-- son deal (lib/legal/splits/deal-import.ts) ; chaque ligne garde d'où elle vient.
--
-- - legal_split_entries.origin : 'deal' pour une ligne reprise du deal, sinon null. Une
--   information pour l'équipe, jamais une validation : la confirmation reste celle des ayants
--   droit.
-- - save_split_draft (dernière définition : 20261215140101) enregistre `origin` de chaque ligne.
-- - split_version_content ne change PAS : l'origine n'est pas dans ce que la personne confirme,
--   les empreintes des versions déjà envoyées restent les mêmes.

alter table public.legal_split_entries
  add column origin text,
  add constraint legal_split_entries_origin_check check (origin is null or origin = 'deal');

create or replace function public.save_split_draft(
  p_project_id uuid,
  p_master_id uuid,
  p_entries jsonb,
  p_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_sheet uuid;
  v_last public.legal_split_versions%rowtype;
  v_version uuid;
  v_entry jsonb;
  v_position integer := 0;
  v_house boolean;
  v_represents integer[];
  v_total numeric;
begin
  select organization_id into v_org from public.projects where id = p_project_id;
  if v_org is null or public.auth_person_id() is null
     or not public.has_permission(v_org, 'manage_legal')
     or not public.can_see_project(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not exists (select 1 from public.project_masters
                  where project_id = p_project_id and master_id = p_master_id) then
    raise exception 'split_title_invalid' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_entries) <> 'array' or jsonb_array_length(p_entries) not between 1 and 30 then
    raise exception 'split_entries_invalid' using errcode = 'P0001';
  end if;

  insert into public.legal_split_sheets (organization_id, project_id, master_id)
  values (v_org, p_project_id, p_master_id)
  on conflict (project_id, master_id) do nothing;
  select id into v_sheet from public.legal_split_sheets
   where project_id = p_project_id and master_id = p_master_id;

  select * into v_last from public.legal_split_versions
   where sheet_id = v_sheet order by version desc limit 1 for update;
  if found and v_last.status = 'draft' then
    v_version := v_last.id;
    delete from public.legal_split_entries where version_id = v_version;
    update public.legal_split_versions
       set note = nullif(btrim(coalesce(p_note, '')), '') where id = v_version;
  else
    insert into public.legal_split_versions (organization_id, sheet_id, version, note, created_by)
    values (v_org, v_sheet, coalesce(v_last.version, 0) + 1,
            nullif(btrim(coalesce(p_note, '')), ''), public.auth_person_id())
    returning id into v_version;
    perform public.log_split_event(v_org, v_version, 'split.version_created');
  end if;

  for v_entry in select * from jsonb_array_elements(p_entries) loop
    v_position := v_position + 1;
    if nullif(v_entry ->> 'contact_id', '') is not null and not exists (
      select 1 from public.network_contacts
       where id = (v_entry ->> 'contact_id')::uuid and organization_id = v_org) then
      raise exception 'split_contact_invalid' using errcode = 'P0001';
    end if;
    v_house := coalesce((v_entry ->> 'house')::boolean, false);
    v_represents := case when jsonb_typeof(v_entry -> 'represents') = 'array'
      then array(select x::integer from jsonb_array_elements_text(v_entry -> 'represents') x)
      end;
    if v_entry ->> 'role' = 'publisher' then
      -- A publisher represents creators; one of the Réseau is picked there (JUR-01).
      if coalesce(cardinality(v_represents), 0) = 0 then
        raise exception 'split_publisher_unlinked' using errcode = 'P0001';
      end if;
      if not v_house and nullif(v_entry ->> 'contact_id', '') is null then
        raise exception 'split_publisher_contact_required' using errcode = 'P0001';
      end if;
    elsif v_house or v_represents is not null then
      raise exception 'split_entries_invalid' using errcode = 'P0001';
    end if;
    insert into public.legal_split_entries
      (organization_id, version_id, position, name, role, share, contact_id, credit_id,
       represents, house, origin)
    values (v_org, v_version, v_position, btrim(v_entry ->> 'name'), v_entry ->> 'role',
            (v_entry ->> 'share')::numeric,
            case when v_house then null else nullif(v_entry ->> 'contact_id', '')::uuid end,
            nullif(v_entry ->> 'credit_id', '')::uuid, v_represents, v_house,
            nullif(v_entry ->> 'origin', ''));
  end loop;

  -- Each publisher represents creators of this version; the house appears once.
  if exists (
    select 1 from public.legal_split_entries p, unnest(p.represents) r (pos)
     where p.version_id = v_version
       and not exists (select 1 from public.legal_split_entries c
                        where c.version_id = v_version and c.position = r.pos
                          and c.role in ('author', 'composer', 'author_composer', 'arranger',
                                         'adapter'))
  ) then
    raise exception 'split_publisher_unlinked' using errcode = 'P0001';
  end if;
  if (select count(*) from public.legal_split_entries
       where version_id = v_version and house) > 1 then
    raise exception 'split_entries_invalid' using errcode = 'P0001';
  end if;
  -- A draft may stay under 100 % (what is left is shown, never stored); never above.
  select coalesce(sum(share), 0) into v_total
    from public.legal_split_entries where version_id = v_version;
  if v_total > 100 then
    raise exception 'split_total_over_100' using errcode = 'P0001',
      detail = (v_total - 100)::text;
  end if;
  return v_version;
end;
$$;
