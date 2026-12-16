-- 20261216120101: with no business manager, the deals of a collective go to the only member who negotiates
-- (a « business » member); with two who negotiate, to nobody. Run with `supabase test db`.
begin;
select plan(3);

create function pg_temp.new_user(p_email text) returns uuid language plpgsql as $$
declare v_id uuid := gen_random_uuid();
begin
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_user_meta_data)
  values (v_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          p_email, now(), jsonb_build_object('first_name', split_part(p_email, '@', 1)));
  return v_id;
end $$;

create temp table ids (name text primary key, id uuid) on commit drop;
insert into ids select 'org', id from public.organizations where slug = 'pds';
-- Nobody negotiates but the one created here.
update public.memberships set role = 'project_manager'
 where organization_id = (select id from ids where name = 'org') and role in ('business_manager', 'business');
insert into ids select 'bili', pg_temp.new_user('bili-' || substr(md5(random()::text), 1, 8) || '@pds.test');
update public.memberships m set status = 'approved', role = 'business'
 where m.person_id = (select person_id from public.accounts where id = (select id from ids where name = 'bili'));
insert into ids select 'bili_person', person_id from public.accounts where id = (select id from ids where name = 'bili');

select is(public.organization_business_manager((select id from ids where name = 'org')),
  (select id from ids where name = 'bili_person'),
  'no business manager: the only member who negotiates gets the deals');

insert into ids select 'other', pg_temp.new_user('other-' || substr(md5(random()::text), 1, 8) || '@pds.test');
update public.memberships m set status = 'approved', role = 'business'
 where m.person_id = (select person_id from public.accounts where id = (select id from ids where name = 'other'));
select is(public.organization_business_manager((select id from ids where name = 'org')), null::uuid,
  'two members who negotiate and no business manager: nobody');

update public.memberships m set role = 'business_manager'
 where m.person_id = (select person_id from public.accounts where id = (select id from ids where name = 'other'));
select is(public.organization_business_manager((select id from ids where name = 'org')),
  (select person_id from public.accounts where id = (select id from ids where name = 'other')),
  'one business manager: him, before the other negotiators');

select * from finish();
rollback;
