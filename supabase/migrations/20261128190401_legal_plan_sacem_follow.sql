-- Retours d'Ibé « PDS MIC 3 » (15/11/2026), sujets 06 et 10, after 20261128190301: a
-- launched plan follows each title's SACEM decision.
--
-- At the launch, the plan stores one SACEM item per title as the decision then said
-- (lib/legal/plan/proposal-titles.ts): « formality:<title> » « Déclarer « X » à la
-- SACEM » when PDS declares, « formality:<title> » « Suivre la déclaration SACEM… »
-- when a third party does, « sacem:<title> » « Décider si « X » est à déclarer… » when
-- nobody said. When the decision changes afterwards (the project's rule, or a title's
-- exception), the open item kept its first label, status and task: « Déclaration
-- SACEM » stayed while a third party now declares (recette du 28/11/2026).
--
-- legal_follow_sacem_items(project) brings every open SACEM item of a launched plan in
-- line with its title's decision (legal_title_sacem):
--   - to confirm  → « sacem:<title> », the clarification, to do now;
--   - third party → « formality:<title> », the follow-up, waiting for the third party;
--   - PDS         → « formality:<title> », the declaration, after the title's fiches,
--                   split and borrowings still in the plan (as the proposal);
--   - « Non » or already done → untouched: legal_plan_item_done says it is done and
--                   legal_tick_tasks closes its task.
-- The task follows: its title becomes the item's label, a task closed while the item
-- is open again is reopened, a missing one is created (legal_plan_item_task). The
-- labels mirror lib/i18n/fr/legal.ts (plan.items.formality, sacemFollow, sacemClarify).
-- Run by a trigger on legal_sacem_titles and legal_project_rules, before their writer
-- ticks the tasks; once here for the plans already launched.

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
revoke execute on function public.legal_follow_sacem_items(uuid) from public, anon, authenticated;

comment on function public.legal_follow_sacem_items(uuid) is
  'PDS MIC 3 (06, 10): the open SACEM items of a launched plan follow their title''s decision (legal_title_sacem): key, label, status, dependencies and task. Labels mirror lib/i18n/fr/legal.ts.';

create or replace function public.legal_follow_sacem_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.legal_follow_sacem_items(
    case when tg_op = 'DELETE' then old.project_id else new.project_id end);
  return null;
end;
$$;
revoke execute on function public.legal_follow_sacem_trigger() from public, anon, authenticated;

create trigger legal_sacem_titles_follow_plan
  after insert or update or delete on public.legal_sacem_titles
  for each row execute function public.legal_follow_sacem_trigger();

create trigger legal_project_rules_follow_plan
  after insert or update on public.legal_project_rules
  for each row execute function public.legal_follow_sacem_trigger();

-- The plans already launched, once.
select public.legal_follow_sacem_items(p.project_id)
  from public.legal_plans p
 where p.launched_at is not null;
