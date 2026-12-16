-- Termes d'un deal, 15/12/2026 (…20261215130101): the artist's rights (`songwriting_split`, spec PDS
-- of 15/12/2026) are refused over 100 points with term_share_over, accepted under 100 (never blocked);
-- the accord de principe needs a written term, whatever its state (no state is chosen any more).
-- Run with `supabase test db`.
begin;
select plan(7);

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
  from (values ('director'), ('owner'), ('other_pm'), ('glen'), ('thibault'), ('creative')) as r (name);
insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('other_pm', 'project_manager'), ('glen', 'business_manager'),
               ('thibault', 'business'), ('creative', 'creative_director')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'other_pm', 'glen', 'thibault', 'creative');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;
create function pg_temp.deal(p text) returns public.deals
  language sql as $$ select * from public.deals where id = pg_temp.id_of(p) $$;
grant execute on function pg_temp.deal(text) to authenticated;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Nadia'), ('Sami')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('nadia', 'Nadia'), ('sami', 'Sami')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

-- Two collectives: c1 launched and run by « owner », c2 not launched.
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'm1', public.create_master(pg_temp.id_of('org'), 'Un ' || pg_temp.tag(),
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')));
insert into ids select 'm2', public.create_master(pg_temp.id_of('org'), 'Deux ' || pg_temp.tag(),
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')));
insert into ids select 'c1', public.create_project(pg_temp.id_of('org'), 'Mic ' || pg_temp.tag(),
  'music_release', array[pg_temp.id_of('m1')], p_music_format => 'single');
insert into ids select 'c2', public.create_project(pg_temp.id_of('org'), 'Mic bis ' || pg_temp.tag(),
  'music_release', array[pg_temp.id_of('m2')], p_music_format => 'single');
insert into ids select 'a_c1', public.transmit_project(pg_temp.id_of('c1'), pg_temp.id_of('owner_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(pg_temp.id_of('a_c1'), 'accepted');
reset role;
update public.projects set collective = true, artist_id = pg_temp.id_of('pds')
 where id in (pg_temp.id_of('c1'), pg_temp.id_of('c2'));
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.add_title_participation(
  (select id from public.project_titles where project_id = pg_temp.id_of('c1')), pg_temp.id_of('nadia'));
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
select public.add_title_participation(
  (select id from public.project_titles where project_id = pg_temp.id_of('c2')), pg_temp.id_of('sami'));
reset role;
insert into ids select 'p1', id from public.title_participations where project_id = pg_temp.id_of('c1');
insert into ids select 'p2', id from public.title_participations where project_id = pg_temp.id_of('c2');

select pg_temp.act_as(pg_temp.id_of('owner'));
insert into ids select 'd1', public.create_deal(
  p_participation_id => pg_temp.id_of('p1'),
  p_assignee_person_id => pg_temp.id_of('glen_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'd2', public.create_deal(
  p_artist_id => pg_temp.id_of('sami'), p_assignee_person_id => pg_temp.id_of('thibault_person'));
reset role;
-- No term written: no accord de principe ---------------------------------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.set_deal_stage(pg_temp.id_of('d1'), 'agreement') $$,
  'P0001', 'agreement_needs_terms', 'no accord de principe before a term is written');
reset role;

-- The artist's rights --------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
select lives_ok($$ select public.set_deal_term(pg_temp.id_of('d2'), 'songwriting_split',
  '{"role": "author", "creatorUnits": 250000, "publisher": {"kind": "to_confirm"},
    "publisherUnits": null, "status": "provisional"}'::jsonb, 'pds_proposal') $$,
  'the artist''s share alone, under 100 points: written');
select throws_ok($$ select public.set_deal_term(pg_temp.id_of('d2'), 'songwriting_split',
  '{"role": "author", "creatorUnits": 600000, "publisher": {"kind": "pds"},
    "publisherUnits": 525000, "status": "provisional"}'::jsonb, 'pds_proposal') $$,
  '22023', 'term_share_over', 'more than 100 points together is refused');
select lives_ok($$ select public.set_deal_term(pg_temp.id_of('d2'), 'songwriting_split',
  '{"role": "author_composer", "creatorUnits": 500000, "publisher": {"kind": "pds"},
    "publisherUnits": 500000, "status": "validated"}'::jsonb, 'pds_proposal') $$,
  'exactly 100 points: written');
select is((select (value ->> 'creatorUnits')::int from public.deal_terms
            where deal_id = pg_temp.id_of('d2') and term_key = 'songwriting_split'),
  500000, 'the value kept as written');
select lives_ok($$ select public.set_deal_term(pg_temp.id_of('d2'), 'master_split',
  '{"shares": [{"party": {"kind": "pds"}, "units": 1500000}]}'::jsonb, 'pds_proposal') $$,
  'another term is not counted in points');

-- The accord de principe after a written term ---------------------------------------
select lives_ok($$ select public.set_deal_stage(pg_temp.id_of('d2'), 'agreement') $$,
  'a written term (never « confirmed ») is enough for the accord de principe');
reset role;

select * from finish();
rollback;
