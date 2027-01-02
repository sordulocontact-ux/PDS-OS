-- Master (UX audit of 01/01/2027): leaving without separate tracks is a
-- plain confirmation (the titles named in withoutStems), and « Pourquoi ce
-- mix est le bon » may stay empty. Same functions, same grants.

CREATE OR REPLACE FUNCTION public.create_master_transmission(p_project_id uuid, p_role text, p_package jsonb, p_note text, p_expires_at timestamp with time zone, p_derogations jsonb DEFAULT '{}'::jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_org uuid;
  v_contact uuid;
  v_token text;
  v_without text[];
  v_allowed text[];
  v_reason text;
  v_parent public.master_transmissions%rowtype;
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_role not in ('mix', 'mastering') then
    raise exception 'invalid_role';
  end if;
  if p_expires_at is null
     or p_expires_at < now() + interval '1 day'
     or p_expires_at > now() + interval '180 days' then
    raise exception 'invalid_expiry';
  end if;
  if p_derogations is null or jsonb_typeof(p_derogations) <> 'object' then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  select b.organization_id,
         case when p_role = 'mix' or b.mastering_same_engineer then b.mix_contact_id
              else b.mastering_contact_id end
    into v_org, v_contact
    from public.master_briefs b
   where b.project_id = p_project_id;
  if v_contact is null then
    raise exception 'no_engineer';
  end if;

  if p_role = 'mix' then
    -- Waiting for the final vocals keeps the mix closed.
    if exists (
      select 1
        from jsonb_array_elements(coalesce(p_package -> 'titles', '[]'::jsonb)) t
        join lateral (
          select s.vocals_final, s.plan from public.master_flow_sources s
           where s.project_id = p_project_id
             and s.master_id::text = t ->> 'masterId'
           order by s.created_at desc limit 1) cur on true
       where cur.vocals_final = false and cur.plan = 'wait') then
      raise exception 'vocals_awaited' using errcode = '23514';
    end if;
    select coalesce(array_agg(coalesce(t ->> 'title', t ->> 'masterId', '?')
                              order by coalesce(t ->> 'title', t ->> 'masterId', '?')), '{}')
      into v_without
      from jsonb_array_elements(coalesce(p_package -> 'titles', '[]'::jsonb)) t
     where jsonb_array_length(coalesce(t -> 'stems', '[]'::jsonb)) = 0;
    select coalesce(array_agg(x order by x), '{}') into v_allowed
      from jsonb_array_elements_text(coalesce(p_derogations -> 'withoutStems', '[]'::jsonb)) x;
    if not v_without <@ v_allowed then
      raise exception 'stems_missing' using errcode = '23514';
    end if;
    v_reason := nullif(btrim(coalesce(p_derogations ->> 'withoutStemsReason', '')), '');
    if char_length(v_reason) > 1000 then
      raise exception 'invalid_input' using errcode = '23514';
    end if;
  end if;

  update public.master_transmissions
     set revoked_at = now()
   where project_id = p_project_id and role = p_role and revoked_at is null;

  if p_role = 'mastering' then
    select * into v_parent from public.master_transmissions
     where project_id = p_project_id and role = 'mix' and contact_id = v_contact
       and revoked_at is null and expires_at > now()
     order by created_at desc limit 1;
  end if;

  if v_parent.id is not null then
    insert into public.master_transmissions
      (organization_id, project_id, role, contact_id, token_hash, expires_at, package, note,
       created_by, derogations, continues_id, link_sent_at, link_sent_by)
    values (v_org, p_project_id, p_role, v_contact,
            'continues:' || gen_random_uuid()::text, p_expires_at,
            p_package, nullif(btrim(p_note), ''), public.auth_person_id(), '{}'::jsonb,
            v_parent.id, now(), public.auth_person_id());
    update public.master_transmissions
       set expires_at = greatest(expires_at, p_expires_at)
     where id = v_parent.id;
    return 'continued';
  end if;

  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.master_transmissions
    (organization_id, project_id, role, contact_id, token_hash, token_secret, expires_at,
     package, note, created_by, derogations)
  values (v_org, p_project_id, p_role, v_contact,
          encode(sha256(convert_to(v_token, 'UTF8')), 'hex'),
          extensions.pgp_sym_encrypt(v_token, public.master_link_key()),
          p_expires_at, p_package, nullif(btrim(p_note), ''), public.auth_person_id(),
          case when p_role = 'mix' and cardinality(v_without) > 0
               then jsonb_build_object('withoutStems', to_jsonb(v_without),
                                       'withoutStemsReason', v_reason)
               else '{}'::jsonb end);
  return v_token;
end;
$function$;

CREATE OR REPLACE FUNCTION public.declare_mix_final(p_project_id uuid, p_master_id uuid, p_file_id uuid, p_note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_file public.master_files%rowtype;
  v_id uuid;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  if not exists (select 1 from public.project_masters
                 where project_id = p_project_id and master_id = p_master_id) then
    raise exception 'title_not_in_project';
  end if;
  select * into v_file from public.master_files
   where id = p_file_id and master_id = p_master_id;
  if not found or v_file.category <> 'audio' or v_file.audio_state is distinct from 'mix' then
    raise exception 'not_a_mix';
  end if;
  if exists (select 1 from public.master_mix_versions
              where project_id = p_project_id and master_id = p_master_id
                and stage = 'mix' and decision = 'approved') then
    raise exception 'already_final';
  end if;
  if exists (select 1 from public.master_mix_versions
              where project_id = p_project_id and file_id = p_file_id) then
    raise exception 'already_a_version';
  end if;
  -- « Pourquoi ce mix est le bon »: optional (02/01/2027).
  if char_length(v_note) > 2000 then
    raise exception 'invalid_input' using errcode = '23514';
  end if;

  insert into public.master_mix_versions
    (organization_id, project_id, master_id, file_id, stage, number, created_by,
     decision, decision_note, decided_by, decided_at)
  select v_file.organization_id, p_project_id, p_master_id, p_file_id, 'mix',
         coalesce(max(v.number), 0) + 1, public.auth_person_id(),
         'approved', v_note, public.auth_person_id(), now()
    from public.master_mix_versions v
   where v.project_id = p_project_id and v.master_id = p_master_id and v.stage = 'mix'
  returning id into v_id;
  return v_id;
end;
$function$;
