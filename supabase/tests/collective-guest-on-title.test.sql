-- Projet collectif, invité choisi sur son son (20261203141101,
-- 20261203141201): at creation, a guest placed on a son gets their
-- participation on that title, a title without a name only for a guest
-- placed on none; « Déplacer sur un son » moves a participation off a title
-- still to be named, same id, and abandons the title left empty; rights of
-- the titles (who creates projects before the launch, its owner after).
-- Run with `supabase test db`.
begin;
select plan(30);

-- Fixtures ------------------------------------------------------------------
create function pg_temp.new_user(p_email text) returns uuid language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_user_meta_data)
  values (v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          p_email, now(), jsonb_build_object('first_name', split_part(p_email, '@', 1)));
  return v_id;
end $$;
create function pg_temp.act_as(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

create temp table ids (name text primary key, id uuid) on commit drop;
grant all on ids to authenticated;
create temp table vars (k text primary key, v text) on commit drop;
grant all on vars to authenticated;
insert into vars select 'tag', substr(md5(random()::text), 1, 8);

insert into ids
select r.name, pg_temp.new_user(r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('other')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'other');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;
-- A project's titles, « position:status:name-or-none » in order.
create function pg_temp.titles(p_project text) returns text[] language sql as $$
  select array_agg(t.position || ':' || t.status || ':' || coalesce(split_part(m.title, ' ', 1), '∅')
                   order by t.position)
    from public.project_titles t left join public.masters m on m.id = t.master_id
   where t.project_id = pg_temp.id_of(p_project) $$;
-- Its participations, « title position:artist:status » in order.
create function pg_temp.guests(p_project text) returns text[] language sql as $$
  select array_agg(t.position || ':' || ids.name || ':' || tp.status order by t.position, ids.name)
    from public.title_participations tp
    join public.project_titles t on t.id = tp.title_id
    join ids on ids.id = tp.artist_id
   where tp.project_id = pg_temp.id_of(p_project) $$;
create function pg_temp.title_at(p_project text, p_position int) returns uuid language sql as $$
  select id from public.project_titles where project_id = pg_temp.id_of(p_project) and position = p_position $$;
grant execute on function pg_temp.title_at(text, int) to authenticated;
create function pg_temp.part(p_project text, p_position int, p_artist text) returns uuid language sql as $$
  select tp.id from public.title_participations tp
   where tp.title_id = pg_temp.title_at(p_project, p_position) and tp.artist_id = pg_temp.id_of(p_artist) $$;
grant execute on function pg_temp.part(text, int, text) to authenticated;
create function pg_temp.placement(p_artist text, p_master text) returns jsonb language sql as $$
  select jsonb_build_object('artist_id', pg_temp.id_of(p_artist),
                            'master_id', case when p_master is null then null else pg_temp.id_of(p_master) end) $$;
grant execute on function pg_temp.placement(text, text) to authenticated;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Aya'), ('Malo'), ('Leo'), ('Zoe')) as v (label);
insert into ids
select lower(v.label), a.id
  from (values ('PDS'), ('Aya'), ('Malo'), ('Leo'), ('Zoe')) as v (label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select v.name, public.create_master(pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), v.credits)
  from (values
    ('m_lignes', 'Lignes', jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main'))),
    ('m_tram', 'Tram', jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main'))),
    ('m_autre', 'Autre', jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')))
  ) as v (name, label, credits);

-- Creation: each guest on their son -------------------------------------------------------
insert into ids select 'c', public.create_collective_project(pg_temp.id_of('org'),
  'Mic ' || pg_temp.tag(), 'music_release', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_master_ids => array[pg_temp.id_of('m_lignes'), pg_temp.id_of('m_tram')],
  p_music_format => 'compilation', p_master_validator_person_id => pg_temp.id_of('owner_person'),
  p_guest_placements => jsonb_build_array(
    pg_temp.placement('aya', 'm_lignes'), pg_temp.placement('malo', 'm_tram'),
    pg_temp.placement('zoe', 'm_lignes'), pg_temp.placement('zoe', 'm_tram'),
    pg_temp.placement('pds', 'm_tram'), pg_temp.placement('aya', 'm_lignes')));
-- One guest without a son: the only title « à nommer ».
insert into ids select 'loose', public.create_collective_project(pg_temp.id_of('org'),
  'Loose ' || pg_temp.tag(), 'music_release', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_master_ids => array[pg_temp.id_of('m_lignes')], p_music_format => 'compilation',
  p_master_validator_person_id => pg_temp.id_of('owner_person'),
  p_guest_placements => jsonb_build_array(pg_temp.placement('aya', 'm_lignes'), pg_temp.placement('leo', null),
                                          pg_temp.placement('leo', null)));
reset role;

select is(pg_temp.titles('c'), array['1:active:Lignes', '2:active:Tram'],
  'guests placed on their son: no title « à nommer »');
select is(pg_temp.guests('c'),
  array['1:aya:proposed', '1:zoe:proposed', '2:malo:proposed', '2:zoe:proposed'],
  'each guest on their son, an artist on two sons twice, a placement given twice once, never the main artist');
select is((select array_agg(a.name || ':' || ma.role order by ma.position = 1 desc, a.name) from public.master_artists ma
             join ids a on a.id = ma.artist_id where ma.master_id = pg_temp.id_of('m_lignes')),
  array['pds:main', 'aya:featuring', 'zoe:featuring'], 'the son credits its guests in featuring after the main artist (M3)');
select is(pg_temp.titles('loose'), array['1:active:Lignes', '2:planned:∅'],
  '« Invité sans son »: one title without a name, once');
select is(pg_temp.guests('loose'), array['1:aya:proposed', '2:leo:proposed'], 'with its participation');

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok(format($q$select public.create_collective_project(%L, 'X', 'music_release', %L, %L,
    p_master_ids => array[%L]::uuid[], p_music_format => 'compilation', p_master_validator_person_id => %L,
    p_guest_placements => jsonb_build_array(pg_temp.placement('aya', 'm_autre')))$q$,
  pg_temp.id_of('org'), pg_temp.id_of('pds'), pg_temp.id_of('owner_person'), pg_temp.id_of('m_lignes'),
  pg_temp.id_of('owner_person')),
  '23514', 'guest_title_not_chosen', 'a guest placed on a master not chosen is refused');
select throws_ok(format($q$select public.create_collective_project(%L, 'X', 'content', %L, %L,
    p_guest_placements => '[{"artist_id": "nope"}]'::jsonb)$q$,
  pg_temp.id_of('org'), pg_temp.id_of('pds'), pg_temp.id_of('owner_person')),
  '22023', 'invalid_guest_placements', 'malformed placements are refused');
select throws_ok(format($q$select public.create_collective_project(%L, 'X', 'content', %L, %L,
    p_guest_placements => '{"artist_id": %s}'::jsonb)$q$,
  pg_temp.id_of('org'), pg_temp.id_of('pds'), pg_temp.id_of('owner_person'), '"x"'),
  '22023', 'invalid_guest_placements', 'placements that are not a list are refused');

-- A collective made before 03/12 (the rule of 26/11): Aya and Malo, credited on no
-- master chosen, each on a title « à nommer » beside the son.
insert into ids select 'old', public.create_collective_project(pg_temp.id_of('org'),
  'Old ' || pg_temp.tag(), 'music_release', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_master_ids => array[pg_temp.id_of('m_autre')], p_music_format => 'compilation',
  p_master_validator_person_id => pg_temp.id_of('owner_person'),
  p_guest_artist_ids => array[pg_temp.id_of('aya'), pg_temp.id_of('malo')]);
insert into ids select 'aya_part', pg_temp.part('old', 2, 'aya');
reset role;
select is(pg_temp.titles('old'), array['1:active:Autre', '2:planned:∅', '3:planned:∅'],
  'the old rule still made a title « à nommer » per guest');

-- « Déplacer sur un son » ------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('other'));
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.id_of('aya_part'), pg_temp.title_at('old', 1), 'Déplacé'),
  'P0002', 'participation_not_found', 'a project manager who does not see the project finds nothing');
reset role;

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok(format('select public.move_title_participation(%L, %L, null)',
    pg_temp.id_of('aya_part'), pg_temp.title_at('old', 1)),
  '23514', 'reason_required', 'the title left empty needs the reason it is abandoned with');
select results_eq(format('select credited, source_abandoned from public.move_title_participation(%L, %L, %L)',
    pg_temp.id_of('aya_part'), pg_temp.title_at('old', 1), 'Invité déplacé sur « Autre »'),
  $$values (0, true)$$, 'before the launch, the direction moves Aya onto the son');
reset role;
select is(pg_temp.part('old', 1, 'aya'), pg_temp.id_of('aya_part'),
  'the participation moved, the same row: its id never changes (deals, waivers)');
select is((select status || ':' || abandon_reason from public.project_titles where id = pg_temp.title_at('old', 2)),
  'abandoned:Invité déplacé sur « Autre »', 'the title left empty is abandoned with the reason given, not deleted');
select is((select count(*)::int from public.project_title_events
            where title_id = pg_temp.title_at('old', 1) and kind = 'participation_added'
              and detail ->> 'moved_from' = pg_temp.title_at('old', 2)::text),
  1, 'the history says it on the son, with where it came from');

-- A title « à nommer » with another guest in play stays.
select pg_temp.act_as(pg_temp.id_of('director'));
select public.add_title_participation(pg_temp.title_at('old', 3), pg_temp.id_of('leo'));
select results_eq(format('select credited, source_abandoned from public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'malo'), pg_temp.title_at('old', 1), 'Déplacé'),
  $$values (0, false)$$, 'Malo moves; Leo still on the title « à nommer »: it stays');
reset role;
select is(pg_temp.titles('old'), array['1:active:Autre', '2:abandoned:∅', '3:planned:∅'], 'titles after the moves');
select is(pg_temp.guests('old'), array['1:aya:proposed', '1:malo:proposed', '3:leo:proposed'], 'guests after the moves');

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 1, 'aya'), pg_temp.title_at('old', 3), 'x'),
  '23514', 'source_title_named', 'only a guest on a title still to be named moves');
select public.add_title_participation(pg_temp.title_at('old', 1), pg_temp.id_of('leo'));
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'leo'), pg_temp.title_at('old', 1), 'x'),
  '23505', 'participation_exists', 'never twice on the same son');
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'leo'), pg_temp.title_at('old', 2), 'x'),
  'P0001', 'title_abandoned', 'never onto an abandoned title');
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'leo'), pg_temp.title_at('old', 3), 'x'),
  '22023', 'same_title', 'never onto its own title');
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'leo'), pg_temp.title_at('c', 1), 'x'),
  'P0002', 'title_not_found', 'never onto a title of another project');
reset role;

-- After the launch: its owner alone; a confirmed guest is credited on the son.
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(
  (select id from public.project_assignments where project_id = pg_temp.id_of('old')), 'accepted');
select public.add_title_participation(pg_temp.title_at('old', 3), pg_temp.id_of('zoe'), 'featuring', 'confirmed');
reset role;
select ok(public.is_project_launched(pg_temp.id_of('old')), 'the project is launched');

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'zoe'), pg_temp.title_at('old', 1), 'x'),
  '42501', 'forbidden', 'once launched, the direction no longer writes the titles');
reset role;
select pg_temp.act_as(pg_temp.id_of('other'));
select throws_ok(format('select public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'zoe'), pg_temp.title_at('old', 1), 'x'),
  'P0002', 'participation_not_found', 'another project manager neither');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select results_eq(format('select credited, source_abandoned from public.move_title_participation(%L, %L, %L)',
    pg_temp.part('old', 3, 'zoe'), pg_temp.title_at('old', 1), 'x'),
  $$values (1, false)$$, 'its owner moves Zoe, confirmed: credited on the son');
reset role;
select ok(exists (select 1 from public.master_artists where master_id = pg_temp.id_of('m_autre')
                   and artist_id = pg_temp.id_of('zoe') and role = 'featuring'),
  'Zoe in featuring on the son''s master');
select is((select status from public.title_participations where id = pg_temp.part('old', 1, 'zoe')),
  'confirmed', 'its status travels with it');

-- Neither the browser nor anon call the helpers.
select ok(not has_function_privilege('authenticated', 'public.project_title_is_unnamed(uuid)', 'execute'),
  'project_title_is_unnamed stays internal');

select * from finish();
rollback;
