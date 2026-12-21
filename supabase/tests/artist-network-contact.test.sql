-- Every artist has their contact in the Réseau
-- (supabase/migrations/20261217100101_artist_network_contact.sql), run with
-- `supabase test db`.
begin;
select plan(5);

create temp table vars (k text primary key, v text) on commit drop;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);
insert into vars select 'org', id::text from public.organizations where slug = 'pds';

-- A new artist gets a new contact, linked, role « artist ».
insert into public.artists (organization_id, name, relation)
values ((select v::uuid from vars where k = 'org'), 'Neuve ' || (select v from vars where k = 'tag'), 'collaboration');
select is(
  (select count(*)::int from public.network_contacts c
     join public.artists a on a.id = c.artist_id
    where a.name = 'Neuve ' || (select v from vars where k = 'tag') and c.archived_at is null),
  1, 'a new artist gets one contact linked to them');
select ok(
  (select 'artist' = any (c.roles) from public.network_contacts c
     join public.artists a on a.id = c.artist_id
    where a.name = 'Neuve ' || (select v from vars where k = 'tag')),
  'the contact made for an artist has the role artist');

-- A contact of the same name, alone and unlinked, is linked instead.
insert into public.network_contacts (organization_id, kind, name, roles)
values ((select v::uuid from vars where k = 'org'), 'person', 'Déjà ' || (select v from vars where k = 'tag'), array['songwriter']);
insert into public.artists (organization_id, name, relation)
values ((select v::uuid from vars where k = 'org'), 'déjà ' || (select v from vars where k = 'tag'), 'collaboration');
select is(
  (select count(*)::int from public.network_contacts
    where lower(name) = lower('Déjà ' || (select v from vars where k = 'tag'))),
  1, 'the existing contact of the same name is linked, never doubled');
select ok(
  (select c.artist_id is not null and c.roles @> array['songwriter', 'artist']
     from public.network_contacts c
    where c.name = 'Déjà ' || (select v from vars where k = 'tag')),
  'the linked contact keeps its roles and takes « artist »');

-- Linking again does nothing.
select is(
  public.artist_network_contact((select id from public.artists
                                  where name = 'Neuve ' || (select v from vars where k = 'tag'))),
  (select c.id from public.network_contacts c join public.artists a on a.id = c.artist_id
    where a.name = 'Neuve ' || (select v from vars where k = 'tag')),
  'an artist with a contact keeps it');

select * from finish();
rollback;
