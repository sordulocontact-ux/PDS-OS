-- PDS Mic user test of 01/01/2027.
-- C3: the SACEM version to sign is refused while the title is provisional or
-- a category of the work has no holder.
-- C4: a guest without a contract holds the release even before « confirmed ».
-- C6: an approved mix of one title no longer freezes the engineer of all.
-- C5: final vocals awaited hold their title, not the whole in-house round.
-- Same signatures: the grants are kept.

CREATE OR REPLACE FUNCTION public.formality_missing(p_formality_id uuid)
 RETURNS text[]
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_missing text[] := public.formality_missing_base(p_formality_id);
  v_vals jsonb;
  v_version public.legal_split_versions%rowtype;
  v_awaited integer;
  v_provisional boolean;
  v_instrumental boolean;
  v_roles text[];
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

  -- A provisional name is no title, and no part of a work stays without a
  -- holder. Only an instrumental has no author (masters.instrumental).
  select ms.title_is_provisional, ms.instrumental into v_provisional, v_instrumental
    from public.legal_formalities f
    join public.masters ms on ms.id = f.master_id
   where f.id = p_formality_id;
  if coalesce(v_provisional, false) then
    v_missing := v_missing || 'title_provisional'::text;
  end if;
  select coalesce(array_agg(r), '{}') into v_roles
    from jsonb_array_elements(case when jsonb_typeof(v_vals -> 'creators') = 'array'
                                   then v_vals -> 'creators' else '[]'::jsonb end) c
   cross join lateral jsonb_array_elements_text(
     case when jsonb_typeof(c -> 'roles') = 'array' then c -> 'roles' else '[]'::jsonb end) r
   where not coalesce((c ->> 'performer_only')::boolean, false);
  -- Nobody on the bulletin at all is already « creators ».
  if cardinality(v_roles) > 0 then
    if not coalesce(v_instrumental, false) and not v_roles && array['author', 'adapter'] then
      v_missing := v_missing || 'author_missing'::text;
    end if;
    if not v_roles && array['composer', 'arranger'] then
      v_missing := v_missing || 'composer_missing'::text;
    end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.contract_gaps(p_project_id uuid, p_scope text, p_strategy_deliverable_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(participation_id uuid, title_id uuid, title_position integer, working_title text, master_title text, artist_name text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select tp.id, t.id, t.position, t.working_title,
         case when coalesce(m.title_is_provisional, false) then null else m.title end,
         a.name
    from public.title_participations tp
    join public.project_titles t on t.id = tp.title_id
    left join public.masters m on m.id = t.master_id
    join public.artists a on a.id = tp.artist_id
   where tp.project_id = p_project_id
     -- A release also waits for the guests still being agreed with: no
     -- contract of theirs is signed. A shoot waits for the confirmed ones.
     and (tp.status = 'confirmed'
          or (p_scope = 'release' and tp.status in ('proposed', 'invited')))
     and t.status <> 'abandoned'
     and (p_strategy_deliverable_id is null
          or not exists (select 1 from public.deliverable_titles d
                          where d.strategy_deliverable_id = p_strategy_deliverable_id)
          or exists (select 1 from public.deliverable_titles d
                      where d.strategy_deliverable_id = p_strategy_deliverable_id
                        and (d.scope = 'all_titles' or d.title_id = t.id)))
     and not public.participation_covered(tp.id, p_scope)
   order by t.position, a.name;
$function$;

CREATE OR REPLACE FUNCTION public.direction_set_master_person(p_project_id uuid, p_field text, p_value text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_org uuid;
  v_kind text := split_part(coalesce(p_value, ''), ':', 1);
  v_id uuid;
  v_stage text;
begin
  select organization_id into v_org from public.projects where id = p_project_id;
  if v_org is null or public.is_project_owner(p_project_id)
     or not public.has_permission(v_org, 'validate')
     or not public.can_see_project(p_project_id) then
    -- The owner writes through the Brief (RLS); here, the DG only.
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_field not in ('mix', 'mastering', 'same', 'validator') then
    raise exception 'invalid_field';
  end if;
  v_stage := case p_field when 'mix' then 'mix' when 'validator' then null else 'mastering' end;
  -- A round is closed once no title needs it any more, or once the engineer
  -- designated has a version approved (a mix declared is not theirs): the
  -- Brief's rule (lib/master-workflow/round-lock.ts).
  if v_stage is not null and (
       (exists (select 1 from public.project_masters pm where pm.project_id = p_project_id)
        and not exists (
          select 1 from public.project_masters pm
            join public.masters m on m.id = pm.master_id
           where pm.project_id = p_project_id
             and m.audio_state is distinct from 'final_master'
             and not exists (select 1 from public.project_titles t
                              where t.project_id = p_project_id and t.master_id = pm.master_id
                                and t.status = 'abandoned')
             and not exists (select 1 from public.master_mix_versions v
                              where v.project_id = p_project_id and v.master_id = pm.master_id
                                and v.stage = v_stage and v.decision = 'approved')))
       or (exists (select 1 from public.master_mix_versions v
                    where v.project_id = p_project_id and v.stage = v_stage
                      and v.decision = 'approved'
                      and (v_stage <> 'mix' or v.decided_at is distinct from v.created_at))
           and exists (
             select 1 from public.master_briefs b
              where b.project_id = p_project_id
                and case when v_stage = 'mix' or b.mastering_same_engineer
                         then coalesce(b.mix_contact_id, b.mix_person_id)
                         else coalesce(b.mastering_contact_id, b.mastering_person_id)
                    end is not null))) then
    raise exception 'round_validated' using errcode = '23514';
  end if;
  if p_field in ('mix', 'mastering') then
    if v_kind not in ('contact', 'person') then
      raise exception 'invalid_value';
    end if;
    v_id := split_part(p_value, ':', 2)::uuid;
  elsif p_field = 'validator' then
    v_id := p_value::uuid;
  elsif p_value not in ('yes', 'no') then
    raise exception 'invalid_value';
  end if;
  insert into public.master_briefs (organization_id, project_id)
  values (v_org, p_project_id)
  on conflict (project_id) do nothing;
  if p_field = 'mix' then
    update public.master_briefs
       set mix_contact_id = case when v_kind = 'contact' then v_id end,
           mix_person_id = case when v_kind = 'person' then v_id end
     where project_id = p_project_id;
  elsif p_field = 'mastering' then
    update public.master_briefs
       set mastering_same_engineer = false,
           mastering_contact_id = case when v_kind = 'contact' then v_id end,
           mastering_person_id = case when v_kind = 'person' then v_id end
     where project_id = p_project_id;
  elsif p_field = 'same' then
    update public.master_briefs
       set mastering_same_engineer = (p_value = 'yes'),
           mastering_contact_id = case when p_value = 'yes' then null else mastering_contact_id end,
           mastering_person_id = case when p_value = 'yes' then null else mastering_person_id end
     where project_id = p_project_id;
  else
    update public.master_briefs set validator_person_id = v_id where project_id = p_project_id;
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.assign_master_round(p_project_id uuid, p_role text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_person uuid;
  v_org uuid;
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_role not in ('mix', 'mastering') then
    raise exception 'invalid_role';
  end if;
  v_person := public.master_round_person(p_project_id, p_role);
  if v_person is null then
    raise exception 'no_engineer';
  end if;
  if p_role = 'mix' and exists (
       select 1 from public.project_masters pm
        join lateral (select s.vocals_final, s.plan from public.master_flow_sources s
                       where s.project_id = p_project_id and s.master_id = pm.master_id
                       order by s.created_at desc limit 1) cur on true
        where pm.project_id = p_project_id and cur.vocals_final = false and cur.plan = 'wait')
     and not exists (
       select 1 from public.project_masters pm
        join lateral (select s.vocals_final, s.plan from public.master_flow_sources s
                       where s.project_id = p_project_id and s.master_id = pm.master_id
                       order by s.created_at desc limit 1) cur on true
        where pm.project_id = p_project_id
          and not (cur.vocals_final is false and cur.plan is not distinct from 'wait')) then
    raise exception 'vocals_awaited' using errcode = '23514';
  end if;
  select organization_id into v_org from public.projects where id = p_project_id;
  if p_role = 'mix' then
    update public.master_briefs set mix_assigned_at = now(), mix_assigned_by = public.auth_person_id()
     where project_id = p_project_id;
  else
    update public.master_briefs
       set mastering_assigned_at = now(), mastering_assigned_by = public.auth_person_id()
     where project_id = p_project_id;
  end if;
  if v_person is distinct from public.auth_person_id() then
    insert into public.notifications
      (organization_id, recipient_person_id, actor_person_id, kind, project_id, subject_id)
    values (v_org, v_person, public.auth_person_id(), 'master_round_assigned', p_project_id, null);
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public._master_auto_assign(p_project_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  b public.master_briefs%rowtype;
  v_actor uuid := public.auth_person_id();
  v_mastering uuid;
begin
  select * into b from public.master_briefs where project_id = p_project_id;
  if not found then
    return;
  end if;
  if b.mix_person_id is not null and b.mix_assigned_at is null and b.recorded_at is not null
     and (not exists (
       select 1 from public.project_masters pm
        join lateral (select s.vocals_final, s.plan from public.master_flow_sources s
                       where s.project_id = p_project_id and s.master_id = pm.master_id
                       order by s.created_at desc limit 1) cur on true
        where pm.project_id = p_project_id and cur.vocals_final = false and cur.plan = 'wait')
          or exists (
       select 1 from public.project_masters pm
        join lateral (select s.vocals_final, s.plan from public.master_flow_sources s
                       where s.project_id = p_project_id and s.master_id = pm.master_id
                       order by s.created_at desc limit 1) cur on true
        where pm.project_id = p_project_id
          and not (cur.vocals_final is false and cur.plan is not distinct from 'wait'))) then
    update public.master_briefs set mix_assigned_at = now(), mix_assigned_by = v_actor
     where id = b.id;
    if b.mix_person_id is distinct from v_actor then
      insert into public.notifications
        (organization_id, recipient_person_id, actor_person_id, kind, project_id, subject_id)
      values (b.organization_id, b.mix_person_id, v_actor, 'master_round_assigned', p_project_id, null);
    end if;
  end if;
  v_mastering := case when b.mastering_same_engineer then b.mix_person_id
                      else b.mastering_person_id end;
  if v_mastering is not null and b.mastering_assigned_at is null and exists (
       select 1 from public.master_mix_versions v
        where v.project_id = p_project_id and v.stage = 'mix' and v.decision = 'approved') then
    update public.master_briefs set mastering_assigned_at = now(), mastering_assigned_by = v_actor
     where id = b.id;
    if v_mastering is distinct from v_actor then
      insert into public.notifications
        (organization_id, recipient_person_id, actor_person_id, kind, project_id, subject_id)
      values (b.organization_id, v_mastering, v_actor, 'master_round_assigned', p_project_id, null);
    end if;
  end if;
end;
$function$;
