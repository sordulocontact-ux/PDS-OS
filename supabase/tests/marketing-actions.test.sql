-- Marketing par action (20261203210101): an action of the Brief is dated in
-- J-n of ITS release (release_id + release_offset_days, same project only),
-- and a content activation goes live only once its content is delivered
-- (marketing_activation_content_gate, audit B7). Rolled back.
begin;
select plan(9);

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

select * from finish();
rollback;
