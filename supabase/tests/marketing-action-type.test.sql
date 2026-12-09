-- La Planche du Brief de sortie (20261205100101): an action keeps the type a
-- person chose among eight, on a content (strategy_deliverables) as on an
-- action without content (levers); null keeps the reading from its words.
-- Rolled back.
begin;
select plan(6);

create temp table ids (name text primary key, id uuid) on commit drop;
insert into ids select 'org', id from public.organizations where slug = 'pds';
insert into public.projects (organization_id, title, type, music_format)
select id, 'AT-' || md5(random()::text), 'music_release', 'single' from ids where name = 'org';
insert into ids select 'p', id from public.projects where title like 'AT-%' order by created_at desc limit 1;

select lives_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, action_type)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p'), 'Capsule', 'social'
$$, 'a content keeps its chosen type');

select lives_ok($$
  insert into public.levers (organization_id, project_id, label, family, state, no_deliverables, action_type)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p'), 'Article Le Monde',
         'promotion_distribution', 'selected', true, 'press'
$$, 'an action without content keeps its chosen type, whatever its words');

select lives_ok($$
  insert into public.levers (organization_id, project_id, label, family, state)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p'), 'Relations presse',
         'promotion_distribution', 'selected'
$$, 'without a type, the action is read from its words (null)');

select throws_ok($$
  insert into public.strategy_deliverables (organization_id, project_id, title, action_type)
  select (select id from ids where name = 'org'), (select id from ids where name = 'p'), 'Clip', 'video'
$$, '23514', null, 'never a type out of the eight');

select throws_ok($$
  update public.levers set action_type = 'campaign'
   where project_id = (select id from ids where name = 'p') and label = 'Relations presse'
$$, '23514', null, 'nor changed to one');

select ok(
  has_column_privilege('authenticated', 'public.levers', 'action_type', 'UPDATE')
  and has_column_privilege('authenticated', 'public.strategy_deliverables', 'action_type', 'INSERT'),
  'the owner may write it, under the policies of the open strategy');

select * from finish();
rollback;
