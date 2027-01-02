-- The edit of a shot deliverable with one editor (Sacha, 01 and 02/01/2027,
-- proto « La page Montage »): the editor works from their private page.
--
-- 1. Their page carries what they need and did not read: the Brief of the
--    deliverable and its references, as handed over by the Conception, with
--    the links noted there for this deliverable.
-- 2. A feedback written by mistake is removed by whoever wrote it, while the
--    version still waits for its decision (never once sent).

-- ---------------------------------------------------------------- 1. Brief

-- What the Conception handed over for a sheet's deliverable: the hand-off the
-- sheet was opened from, else the latest. Internal: called by the link's
-- function only, which has checked the token.
create or replace function public._production_sheet_brief(p_sheet_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $$
declare
  s public.production_sheets%rowtype;
  v_design uuid;
  v_snapshot jsonb;
  v_sheet jsonb;
  v_references jsonb;
begin
  select * into s from public.production_sheets where id = p_sheet_id;
  if not found then
    return null;
  end if;
  select d.id into v_design from public.design_deliverables d
   where d.strategy_deliverable_id = s.deliverable_id
   limit 1;
  select sub.snapshot into v_snapshot
    from public.design_handoffs h
    join public.design_sheets ds on ds.id = h.sheet_id
    join public.design_submissions sub on sub.id = h.submission_id
   where ds.design_deliverable_id = v_design
   order by (h.id is not distinct from s.handoff_id) desc, h.confirmed_at desc
   limit 1;
  v_sheet := coalesce(v_snapshot -> 'sheet', '{}'::jsonb);
  -- The references handed over, then the links noted for this deliverable
  -- (or for the whole project) that are not among them.
  select coalesce(jsonb_agg(x.r order by x.rank, x.at), '[]'::jsonb) into v_references
    from (
      select jsonb_build_object('title', r ->> 'title', 'url', r ->> 'url',
                                'fileName', r ->> 'file_name', 'note', r ->> 'note') as r,
             0 as rank, null::timestamptz as at
        from jsonb_array_elements(case jsonb_typeof(v_snapshot -> 'references')
                                    when 'array' then v_snapshot -> 'references'
                                    else '[]'::jsonb end) r
      union all
      select jsonb_build_object('title', null, 'url', dr.url, 'fileName', null, 'note', dr.note),
             1, dr.created_at
        from public.design_references dr
       where dr.project_id = s.project_id and dr.url is not null
         and exists (select 1 from public.design_reference_links l
                      where l.reference_id = dr.id
                        and (l.design_deliverable_id is null or l.design_deliverable_id = v_design))
         and not exists (select 1
                           from jsonb_array_elements(case jsonb_typeof(v_snapshot -> 'references')
                                                       when 'array' then v_snapshot -> 'references'
                                                       else '[]'::jsonb end) r
                          where r ->> 'url' = dr.url)
    ) x;
  return jsonb_build_object(
    'concept', v_sheet ->> 'concept',
    'intention', v_sheet ->> 'intention',
    'durationMinSeconds', v_sheet -> 'duration_min_seconds',
    'durationMaxSeconds', v_sheet -> 'duration_max_seconds',
    'ratios', case jsonb_typeof(v_sheet -> 'ratios') when 'array' then v_sheet -> 'ratios'
                                                      else '[]'::jsonb end,
    'subtitles', v_sheet -> 'subtitles',
    'constraints', v_sheet ->> 'constraints',
    'notes', v_sheet ->> 'notes',
    'references', v_references);
end;
$$;

revoke all on function public._production_sheet_brief(uuid) from public, anon, authenticated;

-- Same function as 20261019110201, with the Brief.
CREATE OR REPLACE FUNCTION public._get_production_provider_space_h(p_link_hash text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v public.production_provider_links%rowtype;
  v_state text;
begin
  if p_link_hash is null then
    return null;
  end if;
  select * into v from public.production_provider_links
   where token_hash = p_link_hash;
  if not found then
    return null;
  end if;
  v_state := case when v.revoked_at is not null then 'replaced'
                  when v.expires_at < now() then 'expired' else 'open' end;
  if v_state <> 'open' then
    return jsonb_build_object('state', v_state);
  end if;
  return jsonb_build_object(
    'state', 'open',
    'expiresAt', v.expires_at,
    'writable', public.project_stage_in_progress(v.project_id, 'production'),
    'provider', (select c.name from public.network_contacts c where c.id = v.contact_id),
    'project', (select p.title from public.projects p where p.id = v.project_id),
    'deliverable', (select d.title from public.production_sheets sh
                      join public.strategy_deliverables d on d.id = sh.deliverable_id
                     where sh.id = v.sheet_id),
    'manager', (select btrim(concat_ws(' ', pe.first_name, pe.last_name)) from public.projects p
                  join public.people pe on pe.id = p.owner_person_id
                 where p.id = v.project_id),
    'steps', coalesce((select jsonb_agg(jsonb_build_object(
        'id', st.id, 'key', st.step_key, 'label', st.label, 'responsibilities', st.responsibilities,
        'accessNote', st.access_note, 'startsOn', st.starts_on, 'endsOn', st.ends_on,
        'status', st.status) order by st.position, st.created_at)
      from public.production_post_steps st
      where st.sheet_id = v.sheet_id and st.contact_id = v.contact_id), '[]'::jsonb),
    'references', coalesce((select jsonb_agg(jsonb_build_object(
        'kind', r.kind, 'title', r.title, 'url', r.url, 'note', r.note,
        'fileName', f.file_name) order by r.created_at)
      from public.production_post_references r
      left join public.production_files f on f.id = r.file_id
      where r.sheet_id = v.sheet_id), '[]'::jsonb),
    'requests', coalesce((select jsonb_agg(jsonb_build_object(
        'id', rq.id, 'versionNumber', pv.number, 'dueOn', rq.due_on, 'message', rq.message,
        'status', rq.status, 'sentAt', rq.sent_at,
        'comments', coalesce((select jsonb_agg(jsonb_build_object(
            'timecodeMs', c.timecode_ms, 'category', c.category, 'body', c.body,
            'status', c.status) order by c.timecode_ms nulls first, c.created_at)
          from public.production_version_comments c where c.request_id = rq.id), '[]'::jsonb))
        order by pv.number desc)
      from public.production_correction_requests rq
      join public.production_versions pv on pv.id = rq.version_id
      where rq.sheet_id = v.sheet_id and rq.contact_id = v.contact_id
        and rq.status <> 'draft'), '[]'::jsonb),
    'versions', coalesce((select jsonb_agg(jsonb_build_object(
        'number', pv.number, 'status', pv.status, 'url', pv.url,
        'fileName', f.file_name, 'mine', pv.contact_id = v.contact_id,
        'submittedAt', pv.submitted_at, 'createdAt', pv.created_at)
        order by pv.number desc)
      from public.production_versions pv
      left join public.production_files f on f.id = pv.file_id
      where pv.sheet_id = v.sheet_id and pv.status <> 'draft'), '[]'::jsonb),
    'exports', coalesce((select jsonb_agg(jsonb_build_object(
        'id', e.id, 'label', e.label, 'kind', e.kind, 'url', e.url, 'result', e.result,
        'note', e.note, 'spec', e.spec,
        'failed', coalesce((select jsonb_agg(jsonb_build_object('key', i.key, 'note', i.note)
                                              order by i.key)
                              from public.production_export_check_items i
                             where i.line_id = e.id and i.result = 'not_ok'), '[]'::jsonb))
        order by e.position, e.created_at)
      from public.production_export_checks e
      where e.sheet_id = v.sheet_id), '[]'::jsonb),
    -- The Brief, for who makes the edit only: nobody else's mission needs it.
    'brief', case when exists (select 1 from public.production_post_steps st
                                where st.sheet_id = v.sheet_id and st.contact_id = v.contact_id
                                  and st.step_key = 'edit')
                  then public._production_sheet_brief(v.sheet_id) end,
    'approved', exists (select 1 from public.production_versions pv
                         where pv.sheet_id = v.sheet_id and pv.status = 'approved'));
end;
$function$;

-- ------------------------------------------------------------- 2. Feedback

grant delete on public.production_version_comments to authenticated;

create policy production_version_comments_delete on public.production_version_comments
  for delete to authenticated
  using (
    created_by = public.auth_person_id()
    and request_id is null
    and public.production_can_review(project_id)
    and exists (select 1 from public.production_versions v
                 where v.id = version_id and v.status in ('in_review', 'final_review')));
