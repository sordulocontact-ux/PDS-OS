-- Spécification PDS du 15/12/2026 (docs/reunions/2026-12-15-specification-sacem-pds-mic.md,
-- § 5 et § 8 ; ticket .tickets/2026-12-15-sacem-deal-repartition) : la Répartition d'un titre.
--
-- - Rôle « adapter » (adaptateur : il adapte un texte, côté paroles). La contrainte de rôle est
--   redéfinie en entier, `author_composer` compris (20261024000301).
-- - Un brouillon s'enregistre sous 100 % : le reste à attribuer est calculé et affiché, jamais
--   stocké comme une ligne (la contrainte share > 0 reste). Au-dessus de 100 %, refusé
--   (`split_total_over_100`, le dépassement en detail). L'envoi (propose_split_version) exige
--   toujours 100 % pile.
-- - Relance d'une confirmation en attente : le serveur renvoie son lien par e-mail
--   (lib/email/send.ts), sans nouvelle version ni changement de répartition ; ici, le garde-fou
--   (pas deux relances en moins de 24 h) et la trace dans legal_split_events.
-- - Le contenu confirmé (split_version_content) et son empreinte ne changent pas.

alter table public.legal_split_entries
  drop constraint legal_split_entries_role_check,
  add constraint legal_split_entries_role_check
    check (role in ('author', 'composer', 'author_composer', 'arranger', 'adapter',
                    'publisher', 'other'));

alter table public.legal_split_events
  drop constraint legal_split_events_kind_check,
  add constraint legal_split_events_kind_check check (kind in (
    'split.version_created', 'split.proposed', 'split.confirmed', 'split.disputed',
    'split.confirmation_revoked', 'split.reminded'));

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
       represents, house)
    values (v_org, v_version, v_position, btrim(v_entry ->> 'name'), v_entry ->> 'role',
            (v_entry ->> 'share')::numeric,
            case when v_house then null else nullif(v_entry ->> 'contact_id', '')::uuid end,
            nullif(v_entry ->> 'credit_id', '')::uuid, v_represents, v_house);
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

-- « Relancer » a confirmation still awaited: called by the server once its e-mail left
-- (lib/legal/splits/remind-actions.ts). Never a new version, never a new link.
create function public.remind_split_confirmation(p_confirmation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.legal_split_confirmations%rowtype := public.split_confirmation_managed(p_confirmation_id);
  v_last timestamptz;
begin
  if v.status <> 'pending' or v.expires_at <= now()
     or exists (select 1 from public.legal_split_entries where id = v.entry_id and house)
     or not exists (select 1 from public.legal_split_versions
                     where id = v.version_id and status not in ('draft', 'superseded')) then
    raise exception 'split_link_state_invalid' using errcode = 'P0001';
  end if;
  -- Never two reminders to the same person within 24 hours.
  select max(created_at) into v_last from public.legal_split_events
   where entry_id = v.entry_id and kind = 'split.reminded';
  if v_last is not null and v_last > now() - interval '24 hours' then
    raise exception 'split_reminder_too_soon' using errcode = 'P0001',
      detail = (v_last + interval '24 hours')::text;
  end if;
  update public.legal_split_confirmations
     set sent_at = now(), sent_by = public.auth_person_id()
   where id = v.id;
  perform public.log_split_event(v.organization_id, v.version_id, 'split.reminded', v.entry_id);
end;
$$;
revoke execute on function public.remind_split_confirmation(uuid) from public, anon;
grant execute on function public.remind_split_confirmation(uuid) to authenticated;
