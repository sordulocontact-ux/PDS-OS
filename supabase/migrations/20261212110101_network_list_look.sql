-- Réseau : une liste porte une icône ou une image (réunion avec Ibé du
-- 09/12/2026, D13 : « catégories et listes ne doivent pas avoir la même tête »).
--
--   1. network_lists.icon: one of a small series (null = the default list
--      icon); network_lists.image_path: a picture in the `network-pictures`
--      bucket, under `<organization>/lists/<list>/`. Never both: a picture
--      replaces the icon.
--   2. set_network_list_look: the only way to change them, its author alone
--      (like renaming). Returns the previous picture so the app can delete it.
--   3. Storage: the bucket and its read / delete policies of the Réseau's
--      pictures already serve (every member reads, `manage_network` deletes);
--      only the insert needs a policy of its own, since the existing one wants
--      a contact in the path. A list's picture is put by its author.

-- 1. Columns -----------------------------------------------------------------------------

alter table public.network_lists
  add column icon text,
  add column image_path text;

alter table public.network_lists
  add constraint network_lists_icon_check
    check (icon is null or icon in ('star', 'heart', 'microphone', 'camera', 'film',
                                    'rocket', 'bolt', 'handshake', 'bookmark', 'sparkle', 'tag')),
  add constraint network_lists_look_check
    check (icon is null or image_path is null),
  add constraint network_lists_image_path_check
    check (image_path is null
           or image_path like organization_id::text || '/lists/' || id::text || '/%');

comment on column public.network_lists.icon is
  'The icon chosen for the list (null: the default one). Written by set_network_list_look only.';
comment on column public.network_lists.image_path is
  'Storage path (bucket network-pictures) of the list''s picture; replaces the icon. Written by set_network_list_look only.';

-- 2. The gesture -------------------------------------------------------------------------

create or replace function public.set_network_list_look(
  p_list_id uuid,
  p_icon text,
  p_image_path text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_list public.network_lists%rowtype;
  v_icon text := nullif(btrim(p_icon), '');
  v_image text := nullif(btrim(p_image_path), '');
begin
  v_list := public.lock_network_list(p_list_id, false);
  if v_icon is not null and v_icon not in ('star', 'heart', 'microphone', 'camera', 'film',
                                           'rocket', 'bolt', 'handshake', 'bookmark',
                                           'sparkle', 'tag') then
    raise exception 'icon_unknown' using errcode = '22023';
  end if;
  if v_image is not null
     and v_image not like v_list.organization_id::text || '/lists/' || v_list.id::text || '/%' then
    raise exception 'image_not_allowed' using errcode = '22023';
  end if;
  -- A picture replaces the icon.
  if v_image is not null then
    v_icon := null;
  end if;
  if v_icon is not distinct from v_list.icon and v_image is not distinct from v_list.image_path then
    return null;
  end if;
  update public.network_lists
     set icon = v_icon, image_path = v_image
   where id = p_list_id;
  return v_list.image_path;
end;
$$;
revoke execute on function public.set_network_list_look(uuid, text, text) from public, anon;
grant execute on function public.set_network_list_look(uuid, text, text) to authenticated;

-- 3. Storage -----------------------------------------------------------------------------

create policy network_pictures_insert_lists
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'network-pictures'
    and (storage.foldername(name))[2] = 'lists'
    and public.has_permission(public.try_uuid((storage.foldername(name))[1]), 'manage_network')
    -- Read under the caller's RLS: a list kept private by someone else is not
    -- found. objects.name spelled out, as the contacts' policy does.
    and exists (
      select 1 from public.network_lists l
       where l.id = public.try_uuid((storage.foldername(objects.name))[3])
         and l.organization_id = public.try_uuid((storage.foldername(objects.name))[1])
         and l.owner_person_id = public.auth_person_id()
    )
  );
