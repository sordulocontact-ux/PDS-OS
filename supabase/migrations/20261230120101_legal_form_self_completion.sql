-- A fiche received incomplete stays completable by the person on their own
-- link, without the team asking (demo of 21/12/2026), and gets one e-mail the
-- next day with what is missing. Compatible with the deployed code: same
-- functions and signatures, the same 'complement' state.

alter table public.legal_forms add column complement_auto_sent_at timestamptz;

-- What the contract needs (legal_form_missing) then what PDS also wishes
-- (ficheWished, lib/legal/forms/completeness.ts), still unknown.
create function public.legal_form_wanted_missing(p_form_id uuid)
returns text[]
language sql stable security definer set search_path = ''
as $$
  with f as (
    select id, contact_id from public.legal_forms where id = p_form_id),
  s as (
    select coalesce(person, '{}'::jsonb) as person from public.legal_form_submissions
     where form_id = p_form_id order by created_at desc limit 1),
  known as (
    select coalesce(d.details, '{}'::jsonb)
           || jsonb_strip_nulls(jsonb_build_object('phone', c.phone)) as values
      from f
      join public.network_contacts c on c.id = f.contact_id
      left join public.contact_legal_details d on d.contact_id = c.id)
  select array_remove(public.legal_form_missing(p_form_id), 'submission')
         || coalesce((
           select array_agg(w.k order by w.n)
             from s, known,
                  unnest(case when s.person ->> 'entity_type' = 'company'
                              then array['phone']
                              else array['birth_date', 'birth_place', 'phone'] end)
                    with ordinality w (k, n)
            where btrim(coalesce(s.person ->> w.k, '')) = ''
              and btrim(coalesce(known.values ->> w.k, '')) = ''), '{}'::text[]);
$$;
revoke all on function public.legal_form_wanted_missing(uuid) from public, anon, authenticated;

create or replace function public._get_legal_form_h(p_link_hash text)
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_form public.legal_forms%rowtype;
  v_state text;
  v_self text[] := '{}';
begin
  if p_link_hash is null then
    return null;
  end if;
  select * into v_form from public.legal_forms
   where token_hash = p_link_hash;
  if not found then
    return null;
  end if;
  -- Received, nobody asked anything yet: what the person can still add.
  if v_form.status = 'action_required' and v_form.complement_requested_at is null
     and v_form.expires_at >= now() then
    v_self := public.legal_form_wanted_missing(v_form.id);
  end if;
  v_state := case
    when v_form.status = 'revoked' then 'revoked'
    when v_form.status = 'action_required' and v_form.expires_at >= now()
         and (v_form.complement_requested_at is not null or cardinality(v_self) > 0)
      then 'complement'
    when v_form.status in ('complete', 'action_required') then 'submitted'
    when v_form.expires_at < now() then 'expired'
    else 'open' end;
  if v_state not in ('open', 'complement') then
    return jsonb_build_object('state', v_state,
                              'requester', public.legal_form_requester(v_form));
  end if;
  return (
    select jsonb_build_object(
      'state', v_state,
      'version', v_form.definition_version,
      'person', c.name,
      'project', p.title,
      'requester', public.legal_form_requester(v_form),
      'prefill', case when v_form.project_id is null
                      then public.network_fiche_prefill(c.id) else v_form.prefill end,
      'missing', to_jsonb(case when cardinality(v_self) > 0 then v_self
                               else coalesce(v_form.complement_fields, '{}') end),
      'self', cardinality(v_self) > 0,
      'note', v_form.complement_note,
      'known', coalesce(d.details, '{}')
               || jsonb_strip_nulls(jsonb_build_object('email', c.email, 'phone', c.phone)))
      from public.network_contacts c
      left join public.projects p on p.id = v_form.project_id
      left join public.contact_legal_details d on d.contact_id = c.id
     where c.id = v_form.contact_id
  );
end;
$$;

create or replace function public._submit_legal_form_complement_h(p_link_hash text, p_values jsonb)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_form public.legal_forms%rowtype;
  v_fields text[];
  v_needed int;
  v_values jsonb := '{}';
  v_key text;
  v_value jsonb;
begin
  if p_link_hash is null then
    raise exception 'legal_form_closed' using errcode = 'P0001';
  end if;
  select * into v_form from public.legal_forms
   where token_hash = p_link_hash
   for update;
  -- A validated fiche is frozen.
  if not found or v_form.status <> 'action_required' or v_form.expires_at < now() then
    raise exception 'legal_form_closed' using errcode = 'P0001';
  end if;
  if v_form.complement_requested_at is not null then
    -- Asked by the team: every field asked.
    v_fields := v_form.complement_fields;
    v_needed := cardinality(v_fields);
  else
    -- On their own: what they have.
    v_fields := public.legal_form_wanted_missing(v_form.id);
    v_needed := 1;
    if cardinality(v_fields) = 0 then
      raise exception 'legal_form_closed' using errcode = 'P0001';
    end if;
  end if;
  if jsonb_typeof(p_values) <> 'object' then
    raise exception 'legal_form_invalid' using errcode = 'P0001';
  end if;
  -- Only what was asked, each value filled.
  for v_key, v_value in select * from jsonb_each(p_values)
  loop
    if v_key = any(v_fields)
       and nullif(btrim(coalesce(v_value #>> '{}', '')), '') is not null then
      v_values := v_values || jsonb_build_object(v_key, to_jsonb(left(btrim(v_value #>> '{}'), 2000)));
    end if;
  end loop;
  if (select count(*) from jsonb_object_keys(v_values)) < v_needed then
    raise exception 'legal_form_invalid' using errcode = 'P0001';
  end if;

  update public.legal_form_submissions
     set person = person || v_values
   where id = (select id from public.legal_form_submissions
                where form_id = v_form.id order by created_at desc limit 1);
  insert into public.contact_legal_details (contact_id, organization_id, details, definition_version)
  values (v_form.contact_id, v_form.organization_id, v_values, v_form.definition_version)
  on conflict (contact_id) do update
    set details = public.contact_legal_details.details || excluded.details,
        updated_at = now();
  update public.network_contacts
     set email = coalesce(email, nullif(v_values ->> 'email', '')),
         phone = coalesce(phone, nullif(v_values ->> 'phone', ''))
   where id = v_form.contact_id;
  update public.legal_forms
     set complement_fields = null, complement_note = null, complement_requested_at = null,
         submitted_at = now()
   where id = v_form.id;
  return 'action_required';
end;
$$;

-- The one e-mail of the next day (cron only). Claimed and marked at once: a
-- fiche is returned a single time, whatever happens to the sending. Only the
-- fiches sent in the last three days, so nothing old leaves at deployment.
create function public.claim_legal_fiche_reminders()
returns table (
  person_name text, email text, organization text, project text,
  owner_name text, owner_email text, link_sealed text, missing text[])
language sql security definer set search_path = ''
as $$
  with due as (
    select f.id,
           c.name as person_name,
           coalesce(
             (select nullif(btrim(s.person ->> 'email'), '')
                from public.legal_form_submissions s
               where s.form_id = f.id order by s.created_at desc limit 1),
             c.email) as email,
           o.name as organization,
           p.title as project,
           nullif(btrim(concat_ws(' ', w.first_name, w.last_name)), '') as owner_name,
           w.email::text as owner_email,
           f.link_sealed,
           public.legal_form_wanted_missing(f.id) as missing
      from public.legal_forms f
      join public.network_contacts c on c.id = f.contact_id
      join public.organizations o on o.id = f.organization_id
      join public.projects p on p.id = f.project_id and p.archived_at is null
      left join public.people w on w.id = p.owner_person_id
     where f.status = 'action_required'
       and f.complement_requested_at is null
       and f.complement_auto_sent_at is null
       and f.link_sealed is not null
       and f.expires_at > now()
       and f.submitted_at between now() - interval '3 days' and now() - interval '20 hours'),
  claimed as (
    update public.legal_forms f
       set complement_auto_sent_at = now()
      from due
     where f.id = due.id and f.complement_auto_sent_at is null
       and cardinality(due.missing) > 0 and due.email is not null
    returning f.id)
  select d.person_name, d.email, d.organization, d.project,
         d.owner_name, d.owner_email, d.link_sealed, d.missing
    from due d join claimed using (id);
$$;
revoke all on function public.claim_legal_fiche_reminders() from public, anon, authenticated;
grant execute on function public.claim_legal_fiche_reminders() to service_role;
