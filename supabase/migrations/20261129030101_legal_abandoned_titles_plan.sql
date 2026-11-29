-- Test des cas limites du 29/11/2026 (« PDS Mic 31 (cas) », cas c), after
-- 20261128190401: a collective's abandoned title still had its SACEM item followed
-- (changing the project's SACEM rule created « Suivre la déclaration SACEM de
-- « Titre B » », todo, for the abandoned title), and the shared « Faire remplir les
-- fiches » item waited for the fiches of people credited only on abandoned titles.
--
--   - legal_follow_sacem_items skips the items of abandoned titles; a trigger on
--     project_titles follows again when a title is abandoned or reactivated;
--   - legal_plan_item_done('onboarding') leaves out the credits of abandoned titles
--     (as lib/legal/tracking/sources.ts).
-- The Juridique's screens compute the rest (lib/legal/demarches/build.ts: a person
-- only on abandoned titles is struck out).

create or replace function public.legal_follow_sacem_items(p_project_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item public.legal_plan_items%rowtype;
  v_sacem record;
  v_title text;
  v_third text;
  v_key text;
  v_label text;
  v_status text;
  v_why text;
  v_deps text[];
begin
  for v_item in
    select i.* from public.legal_plan_items i
      join public.legal_plans p on p.id = i.plan_id
     where i.project_id = p_project_id
       and p.launched_at is not null
       and i.kind = 'formality'
       and i.master_id is not null
       and i.status not in ('done', 'obsolete')
       -- A collective's abandoned title asks nothing more (lot 9): its item is
       -- neither relabelled nor given a task again.
       and not exists (
         select 1 from public.project_titles pt
          where pt.project_id = p_project_id and pt.master_id = i.master_id
            and pt.status = 'abandoned')
  loop
    select * into v_sacem from public.legal_title_sacem(p_project_id, v_item.master_id);
    -- « Non », or registered: done as it is (legal_plan_item_done).
    continue when v_sacem.declaration = 'no' or v_sacem.state = 'done';
    v_title := coalesce(nullif(btrim(v_item.subject), ''),
                        (select m.title from public.masters m where m.id = v_item.master_id));
    if v_sacem.declaration = 'to_confirm' then
      v_key := 'sacem:' || v_item.master_id;
      v_label := format('Décider si « %s » est à déclarer à la SACEM', v_title);
      v_why := 'Personne n''a encore dit si ce titre doit être déclaré, ni qui s''en charge.';
      v_status := 'action_now';
      v_deps := '{}';
    elsif v_sacem.handled_by = 'third_party' then
      select nullif(btrim(t.third_party), '') into v_third
        from public.legal_sacem_titles t
       where t.project_id = p_project_id and t.master_id = v_item.master_id;
      v_key := 'formality:' || v_item.master_id;
      v_label := case when v_third is null
                      then format('Suivre la déclaration SACEM de « %s »', v_title)
                      else format('Suivre la déclaration SACEM de « %s » par %s', v_title, v_third)
                 end;
      v_why := 'Un tiers déclare ce titre : PDS vérifie que la déclaration est faite et en garde la preuve.';
      v_status := 'waiting_external';
      v_deps := '{}';
    else
      v_key := 'formality:' || v_item.master_id;
      v_label := format('Déclarer « %s » à la SACEM', v_title);
      v_why := 'La déclaration ouvre les droits d''auteur. Elle attend les informations des '
               'créateurs, la répartition, les autorisations d''œuvres existantes et le master final.';
      -- Already the declaration: it keeps what it waits for and its state.
      continue when v_item.item_key = v_key and v_item.status <> 'waiting_external';
      -- What the proposal makes it wait for, among the plan's items.
      select coalesce(array_agg(o.item_key order by o.created_at), '{}') into v_deps
        from public.legal_plan_items o
       where o.plan_id = v_item.plan_id and o.id <> v_item.id
         and (o.item_key = 'onboarding'
              or o.item_key = 'splits:' || v_item.master_id
              or (o.kind = 'clearance' and o.master_id = v_item.master_id));
      v_status := case when exists (
          select 1 from public.legal_plan_items o
           where o.plan_id = v_item.plan_id and o.item_key = any (v_deps)
             and o.status not in ('done', 'obsolete')
             and not public.legal_plan_item_done(o))
        then 'blocked' else 'action_now' end;
    end if;
    -- Another item already holds the key (unique per plan): leave this one.
    continue when v_key <> v_item.item_key and exists (
      select 1 from public.legal_plan_items o
       where o.plan_id = v_item.plan_id and o.item_key = v_key);
    continue when v_key = v_item.item_key and v_label = v_item.label
              and v_status = v_item.status and v_deps = v_item.depends_on;
    update public.legal_plan_items
       set item_key = v_key, label = v_label, why = v_why, status = v_status,
           depends_on = v_deps, updated_at = now()
     where id = v_item.id
    returning * into v_item;
    -- Its task says the same, open while the item is.
    update public.tasks
       set title = v_label,
           status = 'todo',
           done_at = null
     where legal_plan_item_id = v_item.id
       and (title is distinct from v_label or status = 'done')
       and status in ('todo', 'done');
    perform public.legal_plan_item_task(v_item.id);
  end loop;
end;
$$;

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
         -- A collective's abandoned title asks no fiche any more (lot 9).
         and not exists (
           select 1 from public.project_titles pt
            where pt.project_id = p_item.project_id and pt.master_id = c.master_id
              and pt.status = 'abandoned')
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

create trigger project_titles_follow_sacem
  after update of status on public.project_titles
  for each row
  when (old.status is distinct from new.status)
  execute function public.legal_follow_sacem_trigger();
