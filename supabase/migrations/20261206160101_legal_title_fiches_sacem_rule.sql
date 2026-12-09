-- Audit du Juridique après le Dossier (04/12/2026), bugs B2 and B3, after
-- 20261129030101.
--
-- B2. A son's split waited for the fiches of every son of the collective (« Se débloque
-- après : 4 fiches », one of them on another title): a title's split and SACEM items
-- depended on the shared « onboarding » item (every credited person's fiche). Rule:
-- « Une personne d'un son n'est que dans ce son » (docs/VISION-UX.md § 3). A title now
-- waits for the fiches of the creators credited on THIS title only, said by the
-- dependency `fiches:<master>` (lib/legal/plan/proposal-titles.ts, titleFichesKey) and
-- read by legal_title_fiches_done. The plans already launched have their stored
-- `onboarding` dependency of a title's item recomputed here; the shared item itself
-- stays (the fiches still to send).
--
-- B3. The Confirmation showed « SACEM · Déclarée par PDS » (or « par l'éditeur ») as the
-- project's rule while none was stored for a dossier confirmed before 04/12/2026, so each
-- title stayed « à confirmer » and its SACEM step asked again « Décider pour ce titre »,
-- leading to a page that no longer exists. Decision of 05/12/2026 (CODER.md): the
-- project's rule applies to the titles already confirmed. For each confirmed dossier
-- without a SACEM rule, the rule the Confirmation showed is stored (the publisher's when
-- the Dossier named one, else PDS: lib/legal/confirmation/sons.ts, collectiveRules); a
-- title whose bulletin PDS has already begun keeps PDS as its own exception (nothing in
-- progress changes hands); the « à confirmer » exceptions of those dossiers (no
-- decision, nothing else stored) are removed so the rule applies. The triggers on both
-- tables bring the plan's SACEM items in line (legal_follow_sacem_items).

-- The fiches of the creators credited on a title (authors, composers, arrangers) are
-- all complete. Mirrors lib/legal/tracking/state.ts (titleFichesDone).
create or replace function public.legal_title_fiches_done(p_project_id uuid, p_master_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.master_contributors c
     where c.master_id = p_master_id
       and c.role in ('composer', 'lyricist', 'arranger')
       and (c.contact_id is null or not exists (
         select 1 from public.legal_forms f
          where f.project_id = p_project_id and f.contact_id = c.contact_id
            and f.status = 'complete')));
$$;
revoke execute on function public.legal_title_fiches_done(uuid, uuid) from public, anon, authenticated;

comment on function public.legal_title_fiches_done(uuid, uuid) is
  'Audit 04/12/2026 (B2): the fiches of the creators credited on this title are complete. A title''s split and SACEM wait for these only (dependency fiches:<master>).';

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
       -- A collective's abandoned title asks nothing more (lot 9).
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
      -- What the proposal makes it wait for: this title's creators' fiches (B2), its
      -- split and its borrowings still in the plan.
      select coalesce(array_agg(o.item_key order by o.created_at), '{}') into v_deps
        from public.legal_plan_items o
       where o.plan_id = v_item.plan_id and o.id <> v_item.id
         and (o.item_key = 'splits:' || v_item.master_id
              or (o.kind = 'clearance' and o.master_id = v_item.master_id));
      if not public.legal_title_fiches_done(p_project_id, v_item.master_id) then
        v_deps := array['fiches:' || v_item.master_id] || v_deps;
      end if;
      v_status := case when not public.legal_title_fiches_done(p_project_id, v_item.master_id)
                         or exists (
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
revoke execute on function public.legal_follow_sacem_items(uuid) from public, anon, authenticated;

-- B2: the plans already launched. A title's item waits for its own creators' fiches.
update public.legal_plan_items i
   set depends_on = array_replace(i.depends_on, 'onboarding', 'fiches:' || i.master_id)
 where i.master_id is not null
   and i.kind in ('splits', 'formality')
   and 'onboarding' = any (i.depends_on);

-- Its stored state follows (the screens recompute it at each read anyway).
update public.legal_plan_items i
   set status = case when public.legal_title_fiches_done(i.project_id, i.master_id)
                     then 'action_now' else 'blocked' end
 where i.kind = 'splits'
   and i.master_id is not null
   and i.status in ('blocked', 'action_now')
   and i.depends_on = array['fiches:' || i.master_id]
   and i.status is distinct from
       case when public.legal_title_fiches_done(i.project_id, i.master_id)
            then 'action_now' else 'blocked' end;

-- B3: the confirmed dossiers without a SACEM rule.
create temporary table legal_b3_dossiers on commit drop as
  select x.project_id, x.organization_id,
         coalesce(x.confirmed_by, x.created_by, p.owner_person_id) as by_person,
         exists (
           select 1 from public.legal_facts f
            where f.project_id = x.project_id and f.kind = 'publisher'
              and f.superseded_by_answer_id is null) as publisher
    from public.legal_intakes x
    join public.projects p on p.id = x.project_id
    left join public.legal_project_rules r on r.project_id = x.project_id
   where x.status = 'confirmed'
     and r.sacem_managed_outside is null
     and coalesce(x.confirmed_by, x.created_by, p.owner_person_id) is not null;

-- A title whose bulletin PDS has begun keeps PDS, as its own choice.
insert into public.legal_sacem_titles
  (project_id, master_id, organization_id, declaration, handled_by, state, third_party,
   updated_by, updated_at)
select distinct on (f.project_id, f.master_id)
       f.project_id, f.master_id, f.organization_id, 'yes', 'pds', 'to_do', null,
       d.by_person, now()
  from public.legal_formalities f
  join legal_b3_dossiers d on d.project_id = f.project_id
 where d.publisher
on conflict (project_id, master_id) do update
   set declaration = 'yes', handled_by = 'pds', state = 'to_do', third_party = null,
       updated_by = excluded.updated_by, updated_at = now()
 where public.legal_sacem_titles.declaration = 'to_confirm';

-- « À confirmer » said for a title of these dossiers: no decision; the rule applies.
delete from public.legal_sacem_titles t
 using legal_b3_dossiers d
 where t.project_id = d.project_id and t.declaration = 'to_confirm';

-- The rule the Confirmation showed.
insert into public.legal_project_rules
  (project_id, organization_id, sacem_managed_outside, updated_by, updated_at)
select d.project_id, d.organization_id, d.publisher, d.by_person, now()
  from legal_b3_dossiers d
on conflict (project_id) do update
   set sacem_managed_outside = excluded.sacem_managed_outside,
       updated_by = excluded.updated_by, updated_at = now()
 where public.legal_project_rules.sacem_managed_outside is null;
