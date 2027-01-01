-- « Équipes » as a form (Sacha, 01/01/2027, proto « Équipes d'un tournage »,
-- « Réuni »): another person is chosen on the line of a position. An
-- assignment never moves from one person to another (its availability and
-- its note are theirs, production_assignments_check): the former one goes
-- and the new one takes their place, in one transaction and at the same
-- rank. Same right as the table's policies (production_can_organize); the
-- insert keeps every check of the trigger (member, contact, count).
create function public.change_production_holder(
  p_assignment_id uuid,
  p_person_id uuid default null,
  p_contact_id uuid default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old public.production_assignments%rowtype;
begin
  select * into v_old from public.production_assignments
   where id = p_assignment_id for update;
  if not found or not public.production_can_organize(v_old.project_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if (p_person_id is null) = (p_contact_id is null) then
    raise exception 'invalid_input' using errcode = '22023';
  end if;
  delete from public.production_assignments where id = v_old.id;
  insert into public.production_assignments
    (organization_id, project_id, need_id, person_id, contact_id, created_at)
  values (v_old.organization_id, v_old.project_id, v_old.need_id,
          p_person_id, p_contact_id, v_old.created_at);
end;
$$;

revoke execute on function public.change_production_holder(uuid, uuid, uuid) from public, anon;
grant execute on function public.change_production_holder(uuid, uuid, uuid) to authenticated;
