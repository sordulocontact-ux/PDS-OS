-- The SACEM bulletin waits for the title's Répartition confirmed by everyone
-- (spécification PDS du 15/12/2026 § 9, « Conditions d'activation du bouton
-- Générer le bulletin SACEM » : « Tous les ayants droit de la version ont
-- confirmé leurs informations »).
--
-- The title's Répartition is the split sheet of the formality's project and
-- title. When it has an active version (proposed or later: neither a draft
-- nor superseded), « Générer » needs it confirmed:
--   * split_unconfirmed:<n>  n answers still awaited (the house line awaits
--                            none, as consolidate_split_version counts);
--   * split_disputed         a rightholder contested it: fixed, then sent again.
-- A title without a proposed Répartition (no sheet, or a draft only) is not
-- held back by this rule: the bulletin stays possible as before, its shares
-- typed in the dossier (decision of lot L4, ticket of 15/12/2026).
--
-- The formality's state follows the split's: a version proposed, confirmed,
-- contested or replaced settles the formalities of the same title and project
-- (as contracts_tick_formalities does for a signed publishing contract).

create or replace function public.formality_missing(p_formality_id uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_missing text[] := public.formality_missing_base(p_formality_id);
  v_vals jsonb;
  v_version public.legal_split_versions%rowtype;
  v_awaited integer;
begin
  select coalesce(jsonb_object_agg(field_key, value), '{}'::jsonb) into v_vals
    from public.legal_formality_values
   where formality_id = p_formality_id and status = 'validated';
  if nullif(btrim(coalesce(v_vals ->> 'first_exploitation', '')), '') is null then
    v_missing := v_missing || 'first_exploitation'::text;
  end if;
  if coalesce(v_vals -> 'dep_dr' ->> 'choice', '') in ('follow_phono', 'statutory')
     and not coalesce((v_vals -> 'dep_dr' ->> 'checked')::boolean, false) then
    v_missing := v_missing || 'dep_dr_check'::text;
  end if;

  -- The active version of the title's Répartition, in the formality's project.
  select v.* into v_version
    from public.legal_formalities f
    join public.legal_split_sheets s
      on s.project_id = f.project_id and s.master_id = f.master_id
    join public.legal_split_versions v on v.sheet_id = s.id
   where f.id = p_formality_id
     and v.status not in ('draft', 'superseded')
   order by v.version desc
   limit 1;
  if v_version.id is not null and v_version.status <> 'confirmed' then
    if v_version.status = 'disputed' then
      v_missing := v_missing || 'split_disputed'::text;
    else
      -- Each line's latest link speaks for it (consolidate_split_version).
      select count(*) into v_awaited
        from public.legal_split_entries e
       where e.version_id = v_version.id and not e.house
         and coalesce((select c.status from public.legal_split_confirmations c
                        where c.entry_id = e.id and c.version_id = v_version.id
                        order by c.created_at desc limit 1), '') <> 'confirmed';
      if v_awaited > 0 then
        v_missing := v_missing || ('split_unconfirmed:' || v_awaited);
      end if;
    end if;
  end if;
  return v_missing;
end;
$$;

-- A split's state changed: the formalities of its title settle again.
create or replace function public.split_settles_formalities()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then
    return null;
  end if;
  for v_id in
    select f.id from public.legal_formalities f
      join public.legal_split_sheets s
        on s.project_id = f.project_id and s.master_id = f.master_id
     where s.id = new.sheet_id
       and f.status in ('collecting_data', 'ready_to_generate', 'action_required')
  loop
    perform public.formality_settle(v_id);
  end loop;
  return null;
end;
$$;

drop trigger if exists z_formality_split_settle on public.legal_split_versions;
create trigger z_formality_split_settle
  after insert or update of status on public.legal_split_versions
  for each row execute function public.split_settles_formalities();

revoke execute on function public.split_settles_formalities() from public, anon, authenticated;
