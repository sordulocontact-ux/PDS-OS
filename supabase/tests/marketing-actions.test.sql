-- Marketing par action (20261203210101): an action of the Brief is dated in
-- J-n of ITS release (release_id + release_offset_days, same project only),
-- and a content activation goes live only once its content is delivered
-- (marketing_activation_content_gate, audit B7). Its sort (20261212120101):
-- a deadline, a launch, or a period with an end never before its start,
-- moved as a block or stretched by move_marketing_action. Rolled back.
begin;
select plan(20);

create temp table ids (name text primary key, id uuid) on commit drop;
insert into ids select 'org', id from public.organizations where slug = 'pds';
insert into public.projects (organization_id, title, type, music_format)
select id, 'MA-' || md5(random()::text), 'music_release', 'single' from ids where name = 'org';
insert into ids select 'p1', id from public.projects where title like 'MA-%' order by created_at desc limit 1;
insert into public.projects (organization_id, title, type, music_format)
select id, 'MB-' || md5(random()::text), 'music_release', 'single' from ids where name = 'org';
insert into ids select 'p2', id from public.projects where title like 'MB-%' order by created_at desc limit 1;
insert into public.releases (organization_id, project_id, title, planned_release_date)
select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'R1', '2027-03-05';
insert into ids select 'r1', id from public.releases where project_id = (select id from ids where name = 'p1');
insert into public.releases (organization_id, project_id, title)
select (select id from ids where name = 'org'), (select id from ids where name = 'p2'), 'R2';
insert into ids select 'r2', id from public.releases where project_id = (select id from ids where name = 'p2');

select lives_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, release_id, release_offset_days)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Clip',
         (select id from ids where name = 'r1'), -7
$$, 'an action is dated in J-n of a release of its project');

select throws_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, release_id)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Autre',
         (select id from ids where name = 'r2')
$$, '23503', null, 'never the release of another project');

select throws_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, release_offset_days)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Loin', 400
$$, '23514', null, 'an offset stays within a year');

select lives_ok($$
  insert into public.levers (organization_id, project_id, label, family, state, release_id, release_offset_days, no_deliverables)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Relations presse',
         'promotion_distribution', 'selected', (select id from ids where name = 'r1'), -14, true
$$, 'an action without content (a lever) is dated the same way');

delete from public.releases where id = (select id from ids where name = 'r1');
select is((select count(*)::int from public.strategy_deliverables
            where project_id = (select id from ids where name = 'p1') and release_id is null and release_offset_days = -7),
          1, 'a release removed leaves its actions, for the project''s own date');

-- B7: a content activation and its deliverable, ready otherwise (owner, due).
insert into ids select 'owner', m.person_id from public.memberships m
 where m.organization_id = (select id from ids where name = 'org') and m.status = 'approved' limit 1;
insert into ids select 'sd', id from public.strategy_deliverables where title = 'Clip'
  and project_id = (select id from ids where name = 'p1');
insert into public.marketing_activations (organization_id, project_id, kind, title, deliverable_id, source_kind, owner_person_id, due_on)
select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'content', 'Clip',
       (select id from ids where name = 'sd'), 'deliverable', (select id from ids where name = 'owner'),
       (now() at time zone 'Europe/Paris')::date + 10;
insert into ids select 'act', id from public.marketing_activations where deliverable_id = (select id from ids where name = 'sd');
insert into public.marketing_activations (organization_id, project_id, kind, title, source_kind, owner_person_id, due_on)
select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'content', 'Sans contenu', 'manual',
       (select id from ids where name = 'owner'), (now() at time zone 'Europe/Paris')::date + 10;
insert into ids select 'loose', id from public.marketing_activations where title = 'Sans contenu'
  and project_id = (select id from ids where name = 'p1');

select throws_ok($$
  update public.marketing_activations set status = 'in_progress' where id = (select id from ids where name = 'act')
$$, '23514', 'activation_not_done:no_content', 'a content is not launched before it is delivered');

select throws_ok($$
  update public.marketing_activations set status = 'done_declared' where id = (select id from ids where name = 'loose')
$$, '23514', 'activation_not_done:no_content', 'nor declared done with no content at all');

insert into public.deliverable_deliveries (organization_id, project_id, deliverable_id, final_url, approved_at, checked_at, delivered_at)
select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), (select id from ids where name = 'sd'),
       'https://example.test/clip.mp4', now(), now(), now();

select lives_ok($$
  update public.marketing_activations set status = 'in_progress' where id = (select id from ids where name = 'act')
$$, 'delivered, it goes live');

select lives_ok($$
  update public.marketing_activations set status = 'cancelled', status_reason = 'abandon'
   where id = (select id from ids where name = 'loose')
$$, 'cancelling stays possible');

-- Its sort (20261212120101): échéance, lancement, période.
select lives_ok($$
  insert into public.levers (organization_id, project_id, label, family, state, release_offset_days,
                             release_end_offset_days, timing_kind, no_deliverables)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Influence',
         'promotion_distribution', 'selected', -14, -4, 'period', true
$$, 'a period runs from its start to its end');

select throws_ok($$
  insert into public.levers (organization_id, project_id, label, family, state, release_offset_days,
                             release_end_offset_days, timing_kind)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'À l''envers',
         'promotion_distribution', 'selected', -4, -14, 'period'
$$, '23514', null, 'its end never before its start');

select throws_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, release_offset_days, timing_kind)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Sans fin', -7, 'period'
$$, '23514', null, 'a dated period has an end');

select throws_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, release_offset_days,
                                            release_end_offset_days, timing_kind)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Capsule', -7, -2, 'launch'
$$, '23514', null, 'an end only for a period');

select lives_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, timing_kind)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Plus tard', 'period'
$$, 'a period « À dater » has neither start nor end');

select throws_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, timing_kind)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p1'), 'Autre', 'someday'
$$, '23514', null, 'three sorts only');

-- After the Stratégie's validation, its owner moves it (move_marketing_action).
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
grant all on ids to authenticated;
create function pg_temp.id_of(p text) returns uuid language sql as $$ select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;
insert into ids values
  ('director', pg_temp.new_user('ma-director-' || md5(random()::text) || '@pds.test')),
  ('pm', pg_temp.new_user('ma-owner-' || md5(random()::text) || '@pds.test'));
update public.memberships m set status = 'approved', role = r.role
  from (values ('director', 'general_director'), ('pm', 'project_manager')) as r (name, role)
 where m.person_id = (select person_id from public.accounts where id = pg_temp.id_of(r.name));
insert into ids select 'pm_person', a.person_id from public.accounts a where a.id = pg_temp.id_of('pm');
select pg_temp.act_as(pg_temp.id_of('director'));
insert into ids select 'p3', public.create_project(pg_temp.id_of('org'), 'MT ' || md5(random()::text), 'content');
insert into ids select 'a3', public.transmit_project(pg_temp.id_of('p3'), pg_temp.id_of('pm_person'));
reset role;
select pg_temp.act_as(pg_temp.id_of('pm'));
select public.respond_to_assignment(pg_temp.id_of('a3'), 'accepted');
reset role;
update public.project_stages s set state = 'validated'
  from public.stage_definitions d
 where d.id = s.stage_definition_id and s.project_id = pg_temp.id_of('p3')
   and d.key in ('framing', 'launch_strategy');
with x as (insert into public.levers (organization_id, project_id, label, family, state, release_offset_days,
                                      release_end_offset_days, timing_kind, no_deliverables)
           values (pg_temp.id_of('org'), pg_temp.id_of('p3'), 'Influence', 'promotion_distribution',
                   'selected', -14, -4, 'period', true) returning id)
insert into ids select 'period', id from x;

select pg_temp.act_as(pg_temp.id_of('pm'));
select public.move_marketing_action('lever', pg_temp.id_of('period'), null, -10);
reset role;
select is((select array[release_offset_days, release_end_offset_days] from public.levers
            where id = pg_temp.id_of('period')),
          array[-10, 0], 'moved as a block, a period keeps its length');

select pg_temp.act_as(pg_temp.id_of('pm'));
select public.move_marketing_action('lever', pg_temp.id_of('period'), null, -10, 5);
reset role;
select is((select release_end_offset_days from public.levers where id = pg_temp.id_of('period')),
          5, 'stretched, its end follows');

select pg_temp.act_as(pg_temp.id_of('pm'));
select throws_ok($$ select public.move_marketing_action('lever', pg_temp.id_of('period'), null, -10, -12) $$,
                 '23514', 'invalid_input', 'never an end before its start');
reset role;

select pg_temp.act_as(pg_temp.id_of('pm'));
select public.move_marketing_action('lever', pg_temp.id_of('period'), null, -10, null, 'launch');
reset role;
select is((select array[timing_kind, coalesce(release_end_offset_days::text, 'none')] from public.levers
            where id = pg_temp.id_of('period')),
          array['launch', 'none'], 'become a launch, it loses its end');

select pg_temp.act_as(pg_temp.id_of('director'));
select throws_ok($$ select public.move_marketing_action('lever', pg_temp.id_of('period'), null, -3) $$,
                 '42501', 'not_the_project_owner', 'only its owner moves it');
reset role;

select * from finish();
rollback;
