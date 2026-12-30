-- Master: the engineer's rate is agreed by word of mouth or message (Ibé,
-- 21/12/2026). The private link no longer shows, confirms nor proposes any
-- amount; the project's owner notes the agreed one (agree_master_rate).
-- accept_master_rate, propose_master_rate, refuse_master_rate and
-- master_rate_refusals stay until the code in production stops calling them.

-- Taking charge only notes it and tells the sender. The amounts are ignored:
-- the signatures stay for the code still in production.
create or replace function public._take_master_transmission_h(
  p_link_hash text, p_mix_cents bigint default null, p_mastering_cents bigint default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.master_transmissions%rowtype;
begin
  v_row := public._open_transmission_of_h(p_link_hash);
  if v_row.acknowledged_at is not null then
    return 'received';
  end if;

  update public.master_transmissions set acknowledged_at = now() where id = v_row.id;

  if v_row.created_by is not null then
    insert into public.notifications
      (organization_id, recipient_person_id, actor_person_id, kind, project_id, subject_id)
    values (v_row.organization_id, v_row.created_by, null, 'master_transmission_received',
            v_row.project_id, v_row.id);
  end if;
  return 'received';
end;
$$;

-- The package as the public page reads it: no internal rate any more.
CREATE OR REPLACE FUNCTION public._get_master_transmission_h(p_link_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_link public.master_transmissions%rowtype;
  v_row public.master_transmissions%rowtype;
  v_state text;
  v_stages text[];
begin
  if p_link_hash is null then
    return null;
  end if;
  select * into v_link from public.master_transmissions
   where token_hash = p_link_hash;
  if not found then
    return null;
  end if;
  v_state := case
    when v_link.revoked_at is not null and v_link.revoke_reason is not null then 'revoked'
    when v_link.revoked_at is not null then 'replaced'
    when v_link.expires_at < now() then 'expired'
    else null end;
  if v_state is not null then
    return jsonb_build_object('state', v_state);
  end if;
  v_row := public.master_transmission_current(v_link);
  v_state := case when v_row.acknowledged_at is not null then 'received' else 'open' end;
  v_stages := case when v_row.id <> v_link.id then array[v_link.role, v_row.role]
                   else array[v_row.role] end;
  return jsonb_build_object(
    'state', v_state,
    'package', v_row.package,
    'note', v_row.note,
    'sentAt', v_row.created_at,
    'expiresAt', v_link.expires_at,
    'acknowledgedAt', v_row.acknowledged_at,
    'continued', v_row.id <> v_link.id,
    'versions', coalesce((
      select jsonb_agg(jsonb_build_object(
               'masterId', v.master_id, 'title', m.title, 'number', v.number,
               'stage', v.stage,
               'fileName', f.file_name, 'receivedAt', v.created_at,
               'summary', case when v.feedback_sent_at is not null then v.feedback_summary end,
               'sentAt', v.feedback_sent_at,
               'decision', v.decision, 'decidedAt', v.decided_at,
               'decidedBy', nullif(btrim(coalesce(p.first_name, '') || ' ' || coalesce(p.last_name, '')), ''),
               'decisionNote', v.decision_note,
               'reopenedAt', v.reopened_at, 'reopenReason', v.reopen_reason)
             order by v.created_at desc, v.stage desc, v.number desc)
        from public.master_mix_versions v
        join public.masters m on m.id = v.master_id
        left join public.master_files f on f.id = v.file_id
        left join public.people p on p.id = v.decided_by
       where v.project_id = v_row.project_id
         and v.stage = any (v_stages)), '[]'::jsonb),
    'deliveries', coalesce((
      select jsonb_agg(jsonb_build_object(
               'masterId', s.master_id, 'fileName', f.file_name, 'sentAt', s.used_at)
             order by s.used_at desc)
        from public.master_delivery_slots s
        join public.master_files f on f.id = s.file_id
       where s.transmission_id in (v_link.id, v_row.id)), '[]'::jsonb));
end;
$function$;

-- « Noter le tarif »: the amount agreed with the engineer is committed.
create function public.agree_master_rate(p_project_id uuid, p_role text, p_cents bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_name text;
  v_author text;
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_role is null or p_role not in ('mix', 'mastering') then
    raise exception 'invalid_role' using errcode = '23514';
  end if;
  if p_cents is null or p_cents <= 0 or p_cents > 100000000 then
    raise exception 'invalid_amount' using errcode = '23514';
  end if;
  select organization_id into v_org from public.projects where id = p_project_id;
  select c.name into v_name
    from public.master_briefs b
    join public.network_contacts c
      on c.id = case when p_role = 'mix' or b.mastering_same_engineer
                     then b.mix_contact_id else b.mastering_contact_id end
   where b.project_id = p_project_id;
  select nullif(btrim(coalesce(first_name, '') || ' ' || coalesce(last_name, '')), '')
    into v_author from public.people where id = public.auth_person_id();

  insert into public.budget_lines
    (organization_id, project_id, label, amount_cents, status, master_role, family, note)
  values (v_org, p_project_id,
          case p_role when 'mix' then 'Mix' else 'Mastering' end || coalesce(' · ' || v_name, ''),
          p_cents, 'committed', p_role, 'services',
          'Tarif convenu, noté par ' || coalesce(v_author, 'le responsable'))
  on conflict (project_id, master_role) where master_role is not null
  do update set amount_cents = excluded.amount_cents, status = 'committed',
                label = excluded.label, note = excluded.note,
                refused_cents = null, refusal_reason = null,
                refused_at = null, refused_by = null
    where public.budget_lines.status in ('planned', 'proposed');
  if not found then
    raise exception 'rate_already_settled';
  end if;
end;
$$;

revoke execute on function public.agree_master_rate(uuid, text, bigint) from public, anon;
grant execute on function public.agree_master_rate(uuid, text, bigint) to authenticated;
