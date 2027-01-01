-- The Brief créatif as a form (Sacha, 01/01/2027): a field emptied while the
-- brief is written has no answer any more. Until now an answer could only be
-- replaced by another. The former one stays as history (replaced), as with
-- save_design_intention; same right (design_can_write).
create function public.clear_design_intention(p_project_id uuid, p_topic text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.design_can_write(p_project_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext(p_project_id::text || p_topic));
  update public.design_intentions
     set status = 'replaced'
   where project_id = p_project_id and target = 'direction'
     and topic = p_topic and status = 'confirmed';
end;
$$;

revoke execute on function public.clear_design_intention(uuid, text) from public, anon;
grant execute on function public.clear_design_intention(uuid, text) to authenticated;
