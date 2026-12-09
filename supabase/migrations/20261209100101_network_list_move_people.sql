-- Réseau : plusieurs personnes d'une liste à la fois (Sacha, 09/12/2026 :
-- « sélectionner plusieurs personnes pour les retirer / déplacer de groupes »).
-- Until now a person left a list one at a time
-- (remove_contact_from_network_list) and nothing moved her to another list.
--
--   1. remove_contacts_from_network_list: several people leave one list.
--   2. move_contacts_between_network_lists: several people go from one list
--      to another, in one transaction, with their follow-up (to contact,
--      contacted by whom and when, replied): a fact about the person, not
--      about the list. One already in the destination keeps the follow-up
--      she has there.
--
-- Same rights as every gesture on a list's people (lock_network_list with
-- p_people): its author, and on a shared list every member who manages the
-- Réseau. No table added.

-- « Retirer de la liste » on the ticked people: they leave this list only.
-- Returns how many left (one not in the list is skipped).
create function public.remove_contacts_from_network_list(
  p_list_id uuid, p_contact_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_removed integer;
begin
  perform public.lock_network_list(p_list_id, true);
  delete from public.network_list_contacts
   where list_id = p_list_id
     and contact_id = any (coalesce(p_contact_ids, '{}'::uuid[]));
  get diagnostics v_removed = row_count;
  if v_removed > 0 then
    update public.network_lists set updated_at = now() where id = p_list_id;
  end if;
  return v_removed;
end;
$$;
revoke execute on function public.remove_contacts_from_network_list(uuid, uuid[]) from public, anon;
grant execute on function public.remove_contacts_from_network_list(uuid, uuid[]) to authenticated;

-- « Déplacer » the ticked people to another list. Returns how many left the
-- first list.
create function public.move_contacts_between_network_lists(
  p_from_list_id uuid, p_to_list_id uuid, p_contact_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids uuid[] := coalesce(p_contact_ids, '{}'::uuid[]);
  v_to public.network_lists%rowtype;
  v_moved integer;
begin
  if p_from_list_id is null or p_to_list_id is null or p_from_list_id = p_to_list_id then
    raise exception 'same_list' using errcode = '22023';
  end if;
  -- Both lists locked in the same order whatever the direction of the move.
  if p_from_list_id < p_to_list_id then
    perform public.lock_network_list(p_from_list_id, true);
    v_to := public.lock_network_list(p_to_list_id, true);
  else
    v_to := public.lock_network_list(p_to_list_id, true);
    perform public.lock_network_list(p_from_list_id, true);
  end if;

  insert into public.network_list_contacts
    (organization_id, list_id, contact_id, reply, reply_changed_by, reply_changed_at,
     contacted_by, contacted_at, contacted_address, added_by)
  select v_to.organization_id, v_to.id, c.contact_id, c.reply, c.reply_changed_by,
         c.reply_changed_at, c.contacted_by, c.contacted_at, c.contacted_address,
         public.auth_person_id()
    from public.network_list_contacts c
   where c.list_id = p_from_list_id
     and c.organization_id = v_to.organization_id
     and c.contact_id = any (v_ids)
  on conflict (list_id, contact_id) do nothing;

  delete from public.network_list_contacts
   where list_id = p_from_list_id and contact_id = any (v_ids);
  get diagnostics v_moved = row_count;
  if v_moved > 0 then
    update public.network_lists set updated_at = now()
     where id in (p_from_list_id, p_to_list_id);
  end if;
  return v_moved;
end;
$$;
revoke execute on function public.move_contacts_between_network_lists(uuid, uuid, uuid[])
  from public, anon;
grant execute on function public.move_contacts_between_network_lists(uuid, uuid, uuid[])
  to authenticated;
