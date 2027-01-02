-- Deals automatiques d'un PDS MIC (20261212100101, Ibé 09/12/2026 D8 et D9, décisions de Sacha
-- du 11/12): an artist added to a collective has his deal at once, given to the business manager
-- (none when there are several), due at the accords date which follows the shoot; one grouped
-- notification; « Modifier les deals » tells only a change of hands; removed, declined or on an
-- abandoned title, the deal stops (a signed one never moves); back in play, a new one; the
-- contract is neither drafted nor sent before the accord; create_deal takes the live deal back.
-- 20261212100201: the negotiator is told when his deal stops as its artist leaves; « Relancer »
-- him (the project's owner or the direction, once a day, never a concluded deal).
-- Run with `supabase test db`.
begin;
select plan(51);

-- Fixtures ------------------------------------------------------------------------------------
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

insert into ids select 'org', id from public.organizations where slug = 'pds';
-- One business manager only in this test: the local seed's (Glen) steps aside.
update public.memberships set role = 'business'
 where organization_id = (select id from ids where name = 'org') and role = 'business_manager';

insert into ids
select r.name, pg_temp.new_user(r.name || '-' || (select v from vars where k = 'tag') || '@pds.test')
  from (values ('director'), ('owner'), ('glen'), ('other_bm')) as r (name);
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('owner', 'project_manager'),
               ('glen', 'business_manager'), ('other_bm', 'business')) as r (name, role)
 where m.person_id = (select person_id from public.accounts
                       where id = (select id from ids where name = r.name));
insert into ids select name || '_person', a.person_id
  from ids join public.accounts a on a.id = ids.id
 where name in ('director', 'owner', 'glen', 'other_bm');

create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
create function pg_temp.tag() returns text language sql as $$ select v from vars where k = 'tag' $$;
grant execute on function pg_temp.tag() to authenticated;
-- The participation of an artist in the collective (one each, but on the title asked).
create function pg_temp.part(p_artist text) returns uuid language sql as $$
  select tp.id from public.title_participations tp
   where tp.project_id = pg_temp.id_of('c') and tp.artist_id = pg_temp.id_of(p_artist) $$;
grant execute on function pg_temp.part(text) to authenticated;
-- Its live deal.
create function pg_temp.live(p_artist text) returns public.deals language sql as $$
  select * from public.deals where participation_id = pg_temp.part(p_artist) and stage <> 'abandoned' $$;
grant execute on function pg_temp.live(text) to authenticated;
-- Its last stopped deal.
create function pg_temp.stopped(p_artist text) returns public.deals language sql as $$
  select * from public.deals where participation_id = pg_temp.part(p_artist) and stage = 'abandoned'
   order by abandoned_at desc, created_at desc limit 1 $$;
create function pg_temp.told(p_who text, p_kind text) returns integer language sql as $$
  select count(*)::int from public.notifications
   where recipient_person_id = pg_temp.id_of(p_who || '_person') and kind = p_kind $$;
create function pg_temp.title_of(p_master text) returns uuid language sql as $$
  select id from public.project_titles
   where project_id = pg_temp.id_of('c') and master_id = pg_temp.id_of(p_master) $$;
grant execute on function pg_temp.title_of(text) to authenticated;

insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.label || ' ' || pg_temp.tag(), 'collaboration'
  from (values ('PDS'), ('Nadia'), ('Lou'), ('Sam'), ('Kim'), ('Zoe')) as v (label);
insert into ids
select v.name, a.id
  from (values ('pds', 'PDS'), ('nadia', 'Nadia'), ('lou', 'Lou'), ('sam', 'Sam'), ('kim', 'Kim'),
               ('zoe', 'Zoe')) as v (name, label)
  join public.artists a on a.name = v.label || ' ' || pg_temp.tag();

-- 1. At the creation: Nadia on « Un », Lou on « Deux ». -------------------------------------
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'm1', public.create_master(pg_temp.id_of('org'), 'Un ' || pg_temp.tag(),
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')));
insert into ids select 'm2', public.create_master(pg_temp.id_of('org'), 'Deux ' || pg_temp.tag(),
  jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('pds'), 'role', 'main')));
insert into ids select 'c', public.create_collective_project(pg_temp.id_of('org'),
  'Mic ' || pg_temp.tag(), 'music_release', pg_temp.id_of('pds'), pg_temp.id_of('owner_person'),
  p_master_ids => array[pg_temp.id_of('m1'), pg_temp.id_of('m2')],
  p_music_format => 'compilation', p_master_validator_person_id => pg_temp.id_of('owner_person'),
  p_guest_placements => jsonb_build_array(
    jsonb_build_object('artist_id', pg_temp.id_of('nadia'), 'master_id', pg_temp.id_of('m1')),
    jsonb_build_object('artist_id', pg_temp.id_of('lou'), 'master_id', pg_temp.id_of('m2'))));
reset role;

select is((select count(*)::int from public.deals where project_id = pg_temp.id_of('c')), 2,
  'each artist added at the creation has his deal');
select ok((select bool_and(stage = 'to_contact' and kind = 'music'
                           and assignee_person_id = pg_temp.id_of('glen_person'))
             from public.deals where project_id = pg_temp.id_of('c')),
  '« À contacter », given to the business manager');
select ok((select bool_and(due_on is null) from public.deals where project_id = pg_temp.id_of('c')),
  'no date without a shoot');
select is((select count(*)::int from public.deals
            where project_id = pg_temp.id_of('c') and artist_id = pg_temp.id_of('pds')), 0,
  'the main artist has no deal');
select is((select created_by from public.deals where participation_id = pg_temp.part('nadia')),
  pg_temp.id_of('director_person'), 'opened by whoever added the artist');
select is((select count(*)::int from public.deal_events e
             join public.deals d on d.id = e.deal_id
            where d.project_id = pg_temp.id_of('c') and e.kind = 'created'
              and (e.detail ->> 'automatic')::boolean), 2,
  'the journal says it opened by itself');
select is(pg_temp.told('glen', 'deals_transmitted'), 1, 'one grouped notification for the creation');
select is(pg_temp.told('glen', 'deal_assigned'), 0, 'never one per deal');

select pg_temp.act_as(pg_temp.id_of('glen'));
select is((select count(*)::int from public.deals where project_id = pg_temp.id_of('c')), 2,
  'the business manager reads them');
reset role;

-- The project's owner takes it.
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.respond_to_assignment(
  (select id from public.project_assignments where project_id = pg_temp.id_of('c')), 'accepted');
reset role;

-- 2. The date follows the shoot, unless chosen. ----------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.set_project_deal_schedule(pg_temp.id_of('c'), current_date + 40);
reset role;
select ok((select bool_and(due_on = current_date + 19) from public.deals
            where project_id = pg_temp.id_of('c')), 'the shoot set, each deal is due at S-3');
select pg_temp.act_as(pg_temp.id_of('owner'));
select is(public.transmit_participations(pg_temp.id_of('c'), array[pg_temp.part('nadia')],
  pg_temp.id_of('glen_person'), current_date + 12, 'Elle attend notre appel'), 1,
  '« Modifier les deals »: Nadia''s date chosen');
reset role;
select is(pg_temp.told('glen', 'deals_transmitted'), 1,
  'the negotiator is not told again when nothing changes hands');
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.set_project_deal_schedule(pg_temp.id_of('c'), current_date + 30);
reset role;
select is(((pg_temp.live('nadia')).due_on, (pg_temp.live('lou')).due_on),
  (current_date + 12, current_date + 9), 'the shoot moved: a date chosen stays, the others follow');

-- 3. An artist added later, one accepted already. --------------------------------------------
delete from public.notifications
 where recipient_person_id = pg_temp.id_of('glen_person') and kind = 'deals_transmitted';
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.add_title_participation(pg_temp.title_of('m1'), pg_temp.id_of('sam'));
select public.add_title_participation(pg_temp.title_of('m2'), pg_temp.id_of('kim'),
  p_status => 'confirmed');
reset role;
select is(((pg_temp.live('sam')).stage, (pg_temp.live('sam')).assignee_person_id,
           (pg_temp.live('sam')).due_on),
  ('to_contact'::text, pg_temp.id_of('glen_person'), current_date + 9),
  'an artist added later « rentre dans la machine »');
select is((pg_temp.live('kim')).stage, 'negotiation', 'one who already accepted starts in negotiation');
select is(pg_temp.told('glen', 'deals_transmitted'), 1, 'the negotiator is told');

-- 4. Removed, declined, back. ----------------------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.set_title_participation_status(pg_temp.part('lou'), 'withdrawn');
select public.set_title_participation_status(pg_temp.part('sam'), 'declined');
reset role;
select is(((pg_temp.stopped('lou')).outcome, (pg_temp.stopped('lou')).abandon_reason),
  ('withdrawn'::text, null::text), 'the artist removed: his deal stops, « Retiré du projet »');
select is((select detail ->> 'cause' from public.deal_events
            where deal_id = (pg_temp.stopped('lou')).id and kind = 'abandoned'),
  'participation_withdrawn', 'with its journal line');
select is((pg_temp.stopped('sam')).outcome, 'refused', 'the artist who declined: « Refusé »');
select ok((pg_temp.live('lou')).id is null, 'no live deal left');
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.set_title_participation_status(pg_temp.part('lou'), 'invited');
reset role;
select is(((pg_temp.live('lou')).stage, (select count(*)::int from public.deals
                                           where participation_id = pg_temp.part('lou'))),
  ('to_contact'::text, 2), 'back on the title: a new deal, the stopped one stays');

-- 5. A title abandoned, then reactivated. ----------------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.abandon_project_title(pg_temp.title_of('m2'), 'Le son ne sort pas');
reset role;
select is((select count(*)::int from public.deals
            where participation_id in (pg_temp.part('lou'), pg_temp.part('kim'))
              and stage <> 'abandoned'), 0, 'its title abandoned: its artists'' deals stop');
select is((pg_temp.stopped('kim')).outcome, 'withdrawn', 'as « Retiré du projet »');
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.reactivate_project_title(pg_temp.title_of('m2'));
reset role;
select is(((pg_temp.live('lou')).stage, (pg_temp.live('kim')).stage),
  ('to_contact'::text, 'negotiation'::text), 'reactivated: a new deal each');
select is(pg_temp.told('glen', 'deal_withdrawn'), 3,
  'the negotiator is told each deal stopped by a removal (Lou, then Lou and Kim with their title)');

-- 6. A signed deal never moves. --------------------------------------------------------------------
update public.deals set stage = 'signed', agreement_status = 'validated'
 where id = (pg_temp.live('kim')).id;
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.set_title_participation_status(pg_temp.part('kim'), 'withdrawn');
reset role;
select is((select count(*)::int from public.deals
            where participation_id = pg_temp.part('kim') and stage = 'signed'), 1,
  'withdrawn after its signature: the deal stays signed');

-- 7. No contract before the accord: neither drafted nor sent. -----------------------------------------
insert into public.contracts (organization_id, title, type, artist_id, owner_person_id)
values (pg_temp.id_of('org'), 'Contrat Nadia ' || pg_temp.tag(), 'artist', pg_temp.id_of('nadia'),
        pg_temp.id_of('owner_person'));
insert into ids select 'k', id from public.contracts where title = 'Contrat Nadia ' || pg_temp.tag();
select throws_ok($$ update public.title_participations set contract_id = pg_temp.id_of('k')
                    where id = pg_temp.part('nadia') $$,
  'P0001', 'agreement_not_validated', 'no contract on a participation still negotiated');
update public.deals set stage = 'agreement', agreement_status = 'validated'
 where id = (pg_temp.live('nadia')).id;
update public.title_participations set contract_id = pg_temp.id_of('k') where id = pg_temp.part('nadia');
-- Renegotiated after the contract was drafted.
update public.deals set stage = 'negotiation', agreement_status = null
 where id = (pg_temp.live('nadia')).id;
update public.contracts set status = 'approved' where id = pg_temp.id_of('k');
select throws_ok($$ update public.contracts set status = 'sent' where id = pg_temp.id_of('k') $$,
  'P0001', 'agreement_not_validated', 'nor sent for signature while the accord is not validated');
update public.deals set stage = 'agreement', agreement_status = 'validated'
 where id = (pg_temp.live('nadia')).id;
select lives_ok($$ update public.contracts set status = 'sent' where id = pg_temp.id_of('k') $$,
  'sent once the accord is validated again');
select is((pg_temp.live('nadia')).stage, 'contracting', 'and the deal follows its contract');
select is((select tp.status from public.title_participations tp where tp.id = (pg_temp.live('nadia')).participation_id),
  'confirmed', 'the guest whose deal is agreed is confirmed on the project (02/01/2027)');

-- 8. Several business managers: the project's negotiator goes on. -------------------------------------
update public.memberships set role = 'business_manager'
 where person_id = pg_temp.id_of('other_bm_person');
delete from public.notifications where kind = 'deals_transmitted';
select pg_temp.act_as(pg_temp.id_of('owner'));
select public.add_title_participation(pg_temp.title_of('m1'), pg_temp.id_of('zoe'));
reset role;
-- Zoe's deal by its id: the negotiator reads it, not the participations of the project.
insert into ids select 'zoe_deal', (pg_temp.live('zoe')).id;
select is(((pg_temp.live('zoe')).stage, (pg_temp.live('zoe')).assignee_person_id),
  ('to_contact'::text, pg_temp.id_of('glen_person')),
  'two business managers: the deal goes to who negotiates the project''s others (01/01/2027)');
select is((select count(*)::int from public.notifications where kind = 'deals_transmitted'), 1,
  'told once');
update public.deals set assignee_person_id = null where id = pg_temp.id_of('zoe_deal');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.nudge_deal_negotiator((pg_temp.live('zoe')).id) $$,
  '22023', 'negotiator_required', 'no negotiator to nudge');
reset role;

-- 9. « Nouveau deal » on a participation that has its deal takes it back. -----------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select is(public.create_deal(p_participation_id => pg_temp.part('zoe'),
                             p_assignee_person_id => pg_temp.id_of('glen_person')),
  (pg_temp.live('zoe')).id, 'create_deal returns the live deal, never a second');
reset role;
select is(((pg_temp.live('zoe')).assignee_person_id,
           (select count(*)::int from public.deals where participation_id = pg_temp.part('zoe'))),
  (pg_temp.id_of('glen_person'), 1), 'given to the negotiator named');
select is(pg_temp.told('glen', 'deal_assigned'), 1, 'who is told, as for any deal given');

-- « Relancer » the negotiator (20261212100201). ------------------------------------------------
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.nudge_deal_negotiator((pg_temp.live('zoe')).id) $$,
  'the project''s owner nudges the negotiator');
reset role;
select is((pg_temp.told('glen', 'deal_nudged'),
           (select count(*)::int from public.deal_events
             where deal_id = (pg_temp.live('zoe')).id and kind = 'nudged')),
  (1, 1), 'who is told, the journal says it');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.nudge_deal_negotiator((pg_temp.live('zoe')).id) $$,
  'P0001', 'nudge_too_soon', 'once a day at most');
select throws_ok($$ select public.nudge_deal_negotiator(
    (select id from public.deals where participation_id = pg_temp.part('kim') and stage = 'signed')) $$,
  'P0001', 'deal_closed', 'never a concluded deal');
reset role;
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.nudge_deal_negotiator(pg_temp.id_of('zoe_deal')) $$,
  '42501', 'forbidden', 'the negotiator does not nudge himself');
reset role;
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.create_deal(p_participation_id => pg_temp.part('sam')) $$,
  'P0001', 'participation_not_in_play', 'an artist who declined gets no deal');
reset role;

-- « Modifier les deals » sends only what changed (20261212100301). -----------------------------
update public.deals set due_on = current_date - 3 where id = (pg_temp.live('lou')).id;
select pg_temp.act_as(pg_temp.id_of('owner'));
select lives_ok($$ select public.edit_participation_deals(pg_temp.id_of('c'), array[pg_temp.part('lou')],
  pg_temp.id_of('other_bm_person')) $$,
  'a new negotiator alone, the date already passed and left as it is');
reset role;
select is(((pg_temp.live('lou')).assignee_person_id, (pg_temp.live('lou')).due_on),
  (pg_temp.id_of('other_bm_person'), current_date - 3), 'the negotiator changes, the date stays');
select pg_temp.act_as(pg_temp.id_of('owner'));
select throws_ok($$ select public.edit_participation_deals(pg_temp.id_of('c'), array[pg_temp.part('lou')],
  p_due_on => current_date - 1) $$,
  '22023', 'due_on_past', 'a date given is never past');
select throws_ok($$ select public.edit_participation_deals(pg_temp.id_of('c'), array[pg_temp.part('lou')]) $$,
  '22023', 'nothing_to_change', 'nothing given, nothing written');
select is(public.edit_participation_deals(pg_temp.id_of('c'), array[pg_temp.part('lou')],
  p_note => 'Rappeler son manager'), 1, 'a note alone');
reset role;
select is((select count(*)::int from public.deal_events
            where deal_id = (pg_temp.live('lou')).id and kind = 'transmitted'
              and reason = 'Rappeler son manager' and (detail ->> 'edited')::boolean
              and not detail ? 'due_on'),
  1, 'in the journal, the date untouched');

-- 10. Rights: the deals follow the gesture's rights, nothing written directly. -------------------
select pg_temp.act_as(pg_temp.id_of('glen'));
select throws_ok($$ select public.transmit_participations(pg_temp.id_of('c'), array[pg_temp.part('zoe')],
  pg_temp.id_of('glen_person'), current_date + 9) $$,
  'P0002', 'project_not_found', 'the negotiator does not « Modifier les deals » of a project he does not see');
select throws_ok($$ select public.open_participation_deal(pg_temp.part('zoe')) $$,
  '42501', null, 'the internal opening is nobody''s gesture');
reset role;

select * from finish();
rollback;
