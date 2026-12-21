-- Every artist has their contact in the Réseau (Sacha, 17/12/2026: « chaque
-- artiste devrait être dans le réseau »): 40 artists of 58 had none, so a
-- featured artist could not be picked as a writer and the Juridique asked
-- « Ajouter au Réseau » first.
--
--   1. artist_network_contact(): an artist without an active contact gets
--      one — the Réseau's contact of the same name, alone and not linked yet,
--      else a new person contact named as the artist, role « artist ».
--      Never a private contact (someone's own address book).
--   2. Trigger after an artist is created or brought back from the archive.
--   3. Backfill of the existing artists.
--
-- network_contacts_one_per_artist still holds: at most one contact by
-- artist. The contact's picture is read from the artist (lib/network), not
-- copied here.

create or replace function public.artist_network_contact(p_artist_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_artist public.artists;
  v_contact uuid;
  v_matches int;
begin
  select * into v_artist from public.artists where id = p_artist_id;
  if v_artist.id is null or v_artist.archived_at is not null then
    return null;
  end if;

  select c.id into v_contact
    from public.network_contacts c
   where c.organization_id = v_artist.organization_id
     and c.artist_id = v_artist.id
     and c.archived_at is null
   limit 1;
  if v_contact is not null then
    return v_contact;
  end if;

  -- The same name, once, not linked to another artist: it is them.
  select count(*), min(c.id::text)::uuid into v_matches, v_contact
    from public.network_contacts c
   where c.organization_id = v_artist.organization_id
     and c.archived_at is null
     and c.artist_id is null
     and c.private_owner_person_id is null
     and lower(btrim(c.name)) = lower(btrim(v_artist.name));
  if v_matches = 1 then
    update public.network_contacts
       set artist_id = v_artist.id,
           roles = case when 'artist' = any (roles) or cardinality(roles) >= 8
                        then roles else roles || array['artist'] end
     where id = v_contact;
    return v_contact;
  end if;

  insert into public.network_contacts (organization_id, kind, name, roles, artist_id)
  values (v_artist.organization_id, 'person', btrim(v_artist.name), array['artist'], v_artist.id)
  returning id into v_contact;
  return v_contact;
end;
$$;
revoke execute on function public.artist_network_contact(uuid) from public, anon, authenticated;

create or replace function public.artists_network_contact()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.archived_at is null then
    perform public.artist_network_contact(new.id);
  end if;
  return null;
end;
$$;
revoke execute on function public.artists_network_contact() from public, anon, authenticated;

drop trigger if exists z_network_contact on public.artists;
create trigger z_network_contact
  after insert or update of archived_at on public.artists
  for each row execute function public.artists_network_contact();

-- Backfill.
do $$
declare
  r record;
begin
  for r in select id from public.artists where archived_at is null order by created_at loop
    perform public.artist_network_contact(r.id);
  end loop;
end;
$$;
