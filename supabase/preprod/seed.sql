-- Pre-production seed (docs/PREPROD.md): the test accounts of
-- lib/preprod/accounts.ts and one project per moment of
-- lib/preprod/moments.ts, each brought to its moment by the real gestures
-- (the same functions as the app, played as each person: RLS applies).
-- NEVER on the production database: scripts/preprod-reset.sh refuses a base
-- holding any account outside @preprod.pds.
--
-- Run by scripts/preprod-reset.sh after `supabase db reset`, with psql and
-- the variable :pw (the shared password, sent on stdin, never in argv).

\set ON_ERROR_STOP on
begin;

-- Helpers (same as supabase/tests) -------------------------------------------
create function pg_temp.act_as(p_user uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

create temp table ids (name text primary key, id uuid) on commit drop;
grant all on ids to authenticated;
create function pg_temp.id_of(p text) returns uuid language sql as $$
  select id from ids where name = p $$;
grant execute on function pg_temp.id_of(text) to authenticated;

-- Accounts --------------------------------------------------------------------
-- Created as GoTrue does for a confirmed email sign-up; the trigger
-- po_handle_confirmed then adds the person, the account and a pending
-- membership, approved here with its position.
create temp table seed_accounts (key text, email text, first_name text, last_name text, role text);
insert into seed_accounts values
  ('dg',  'claire.morel@preprod.pds', 'Claire', 'Morel',  'general_director'),
  ('cp',  'lina.haddad@preprod.pds',  'Lina',   'Haddad', 'project_manager'),
  ('cp2', 'tom.mercier@preprod.pds',  'Tom',    'Mercier','project_manager'),
  ('da',  'nadia.benali@preprod.pds', 'Nadia',  'Benali', 'creative_director');

-- `supabase db reset` may keep auth.users: start again from no test account.
delete from auth.users where email like '%@preprod.pds';
insert into ids select key, gen_random_uuid() from seed_accounts;

insert into auth.users (instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new)
select '00000000-0000-0000-0000-000000000000', ids.id, 'authenticated', 'authenticated',
       a.email, extensions.crypt(:'pw', extensions.gen_salt('bf')), now(),
       '{"provider": "email", "providers": ["email"]}',
       jsonb_build_object('first_name', a.first_name, 'last_name', a.last_name),
       now(), now(), '', '', '', ''
  from seed_accounts a join ids on ids.name = a.key;

insert into auth.identities (id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), ids.id, ids.id::text,
       jsonb_build_object('sub', ids.id::text, 'email', a.email, 'email_verified', true),
       'email', now(), now(), now()
  from seed_accounts a join ids on ids.name = a.key;

insert into ids select 'org', id from public.organizations where slug = 'pds';
update public.memberships m set status = 'approved', role = a.role
  from seed_accounts a join ids on ids.name = a.key
 where m.person_id = (select person_id from public.accounts where id = ids.id);
insert into ids select a.key || '_person', ac.person_id
  from seed_accounts a join ids on ids.name = a.key join public.accounts ac on ac.id = ids.id;
-- One validator in V1 (sole_validator): Claire alone.
update public.memberships set status = 'suspended'
 where organization_id = pg_temp.id_of('org') and role = 'general_director'
   and status = 'approved' and person_id <> pg_temp.id_of('dg_person');

-- Catalogue: the artist of the proto, one title per project --------------------
select pg_temp.act_as(pg_temp.id_of('dg'));
insert into public.artists (organization_id, name, relation)
values (pg_temp.id_of('org'), 'Mona Lys', 'signed');
insert into ids select 'artist', id from public.artists
 where organization_id = pg_temp.id_of('org') and name = 'Mona Lys';

-- A single, transmitted to Lina, Nadia as creative: what « Nouveau projet »
-- does. Returns nothing; the project is ids.<key>, its assignment <key>_a.
create function pg_temp.new_project(p_key text, p_title text, p_due date) returns void
language plpgsql as $$
declare v_master uuid; v_project uuid;
begin
  v_master := public.create_master(pg_temp.id_of('org'), p_title,
    jsonb_build_array(jsonb_build_object('artist_id', pg_temp.id_of('artist'), 'role', 'main')));
  v_project := public.create_project(
    p_organization_id => pg_temp.id_of('org'), p_title => p_title, p_type => 'music_release',
    p_master_ids => array[v_master], p_due_date => p_due, p_budget_cents => 1500000,
    p_initial_context => 'Premier single de la saison de Mona Lys, avec un clip tourné à Paris.',
    p_assignee_person_id => pg_temp.id_of('cp_person'),
    p_creative_person_ids => array[pg_temp.id_of('da_person')],
    p_music_format => 'single', p_artist_id => pg_temp.id_of('artist'));
  insert into ids values (p_key, v_project);
  insert into ids select p_key || '_a', id from public.project_assignments
   where project_id = v_project order by created_at desc limit 1;
end $$;
grant execute on function pg_temp.new_project(text, text, date) to authenticated;

select pg_temp.new_project('accept', 'Velours', (current_date + 120));
select pg_temp.new_project('framing', 'Néons', (current_date + 100));
select pg_temp.new_project('brief', 'Marée basse', (current_date + 90));
select pg_temp.new_project('plan', 'Ciel ouvert', (current_date + 80));
select pg_temp.new_project('launched', 'Minuit pile', (current_date + 70));
reset role;

-- Lina accepts every project but « Velours », and opens their Cadrage ---------
select pg_temp.act_as(pg_temp.id_of('cp'));
select public.respond_to_assignment(pg_temp.id_of(k || '_a'), 'accepted')
  from unnest(array['framing', 'brief', 'plan', 'launched']) k;
select public.start_framing_without_call(pg_temp.id_of(k))
  from unnest(array['framing', 'brief', 'plan', 'launched']) k;
select public.start_stage(s.id)
  from public.project_stages s
  join public.stage_definitions d on d.id = s.stage_definition_id
 where d.key = 'framing' and s.state = 'not_started'
   and s.project_id in (select id from ids where name in ('framing', 'brief', 'plan', 'launched'));

-- The Cadrage's answers, as fill_page_test_data writes them -------------------
create function pg_temp.answer(p_project uuid, p_key text, p_value jsonb) returns void
language sql as $$
  insert into public.field_values (organization_id, project_id, deliverable, field_key,
                                   value, status, source_type)
  values (pg_temp.id_of('org'), p_project, 'brief', p_key, p_value, 'confirmed', 'manual')
$$;
grant execute on function pg_temp.answer(uuid, text, jsonb) to authenticated;

-- « Néons »: the objective dimension only, the rest is Lina's to fill.
select pg_temp.answer(pg_temp.id_of('framing'), k, to_jsonb(v)) from (values
  ('objective', 'Installer ce titre comme la sortie de référence de Mona Lys cette saison et élargir son public au-delà du rap.'),
  ('success_criteria', '500 000 écoutes en 8 semaines, 3 playlists éditoriales et un passage radio national.'),
  ('main_priority', 'Sortir à la date prévue avec le clip disponible dès le premier jour.')) as a (k, v);

-- Every required question, for the three projects past the Cadrage.
create function pg_temp.full_framing(p_project uuid, p_due date) returns void
language plpgsql as $$
begin
  perform pg_temp.answer(p_project, k, to_jsonb(v)) from (values
    ('objective', 'Installer ce titre comme la sortie de référence de Mona Lys cette saison et élargir son public au-delà du rap.'),
    ('success_criteria', '500 000 écoutes en 8 semaines, 3 playlists éditoriales et un passage radio national.'),
    ('main_priority', 'Sortir à la date prévue avec le clip disponible dès le premier jour.'),
    ('current_state', 'Titre enregistré, mix en cours.')) as a (k, v);
  perform pg_temp.answer(p_project, 'target_date', to_jsonb(p_due::text));
  perform pg_temp.answer(p_project, 'budget_envelope', to_jsonb(1500000));
  perform pg_temp.answer(p_project, k, '{"none": true}') from unnest(array['contributors', 'legal_blockers']) k;
  insert into public.needs (organization_id, project_id, label, family) values
    (pg_temp.id_of('org'), p_project, 'Clip', 'creation_content'),
    (pg_temp.id_of('org'), p_project, 'Contenus réseaux sociaux', 'creation_content'),
    (pg_temp.id_of('org'), p_project, 'Playlisting', 'promotion_distribution');
  insert into public.framing_constraints (organization_id, project_id, type, text)
  values (pg_temp.id_of('org'), p_project, 'production', 'Tournage du clip limité à deux jours.');
  insert into public.framing_legal_parties (organization_id, project_id, party_key, name, roles, document_status)
  values (pg_temp.id_of('org'), p_project, 'artist:' || pg_temp.id_of('artist'), 'Mona Lys',
          array['Artiste principale'], 'to_verify');
end $$;
grant execute on function pg_temp.full_framing(uuid, date) to authenticated;

select pg_temp.full_framing(p.id, p.due_date)
  from public.projects p where p.id in (select id from ids where name in ('brief', 'plan', 'launched'));

-- The Brief as buildBriefSnapshot freezes it (lib/framing/brief-snapshot.ts,
-- schema 2): labels of lib/i18n/fr/framing-intel.ts, values in words.
create function pg_temp.brief_of(p_title text, p_due date) returns jsonb language sql as $$
  select jsonb_build_object(
    'schema', 2,
    'project', jsonb_build_object('title', p_title, 'kind', 'Single', 'artist', 'Mona Lys'),
    'sources', '[]'::jsonb,
    'summary', jsonb_build_object(
      'decisions', jsonb_build_array('Sortir à la date prévue avec le clip disponible dès le premier jour.'),
      'open', jsonb_build_array('Mona Lys : à vérifier'),
      'risks', jsonb_build_array('Production : Tournage du clip limité à deux jours.'),
      'prerequisites', '[]'::jsonb,
      'owners', jsonb_build_array('Responsable : Lina Haddad', 'Validation : Claire Morel')),
    'dimensions', jsonb_build_array(
      jsonb_build_object('dimension', 'objective', 'facts', '[]'::jsonb, 'items', jsonb_build_array(
        jsonb_build_object('key', 'objective', 'label', 'Résultat recherché', 'source', null, 'lines', '[]'::jsonb,
          'value', 'Installer ce titre comme la sortie de référence de Mona Lys cette saison et élargir son public au-delà du rap.'),
        jsonb_build_object('key', 'success_criteria', 'label', 'Critère de réussite', 'source', null, 'lines', '[]'::jsonb,
          'value', '500 000 écoutes en 8 semaines, 3 playlists éditoriales et un passage radio national.'),
        jsonb_build_object('key', 'main_priority', 'label', 'Priorité principale', 'source', null, 'lines', '[]'::jsonb,
          'value', 'Sortir à la date prévue avec le clip disponible dès le premier jour.'),
        jsonb_build_object('key', 'needs', 'label', 'Ce qu''il faut produire', 'source', null,
          'value', 'Clip, Contenus réseaux sociaux, Playlisting',
          'lines', jsonb_build_array('Clip', 'Contenus réseaux sociaux', 'Playlisting')))),
      jsonb_build_object('dimension', 'timing', 'facts', '[]'::jsonb, 'items', jsonb_build_array(
        jsonb_build_object('key', 'target_date', 'label', 'Date cible', 'source', null, 'lines', '[]'::jsonb,
          'value', to_char(p_due, 'DD/MM/YYYY')))),
      jsonb_build_object('dimension', 'budget', 'facts', '[]'::jsonb, 'items', jsonb_build_array(
        jsonb_build_object('key', 'budget_envelope', 'label', 'Enveloppe', 'source', null, 'lines', '[]'::jsonb,
          'value', '15 000 €'),
        jsonb_build_object('key', 'constraints', 'label', 'Contraintes', 'source', null,
          'value', 'Production : Tournage du clip limité à deux jours.',
          'lines', jsonb_build_array('Production : Tournage du clip limité à deux jours.')))),
      jsonb_build_object('dimension', 'team', 'facts', '[]'::jsonb, 'items', jsonb_build_array(
        jsonb_build_object('key', 'contributors', 'label', 'Intervenants', 'source', null, 'lines', '[]'::jsonb,
          'value', 'Rien à signaler'))),
      jsonb_build_object('dimension', 'start', 'facts', '[]'::jsonb, 'items', jsonb_build_array(
        jsonb_build_object('key', 'current_state', 'label', 'État réel', 'source', null, 'lines', '[]'::jsonb,
          'value', 'Titre enregistré, mix en cours.'))),
      jsonb_build_object('dimension', 'legal', 'facts', '[]'::jsonb, 'items', jsonb_build_array(
        jsonb_build_object('key', 'legal_parties', 'label', 'Parties impliquées', 'source', null,
          'value', 'Mona Lys · à vérifier', 'lines', jsonb_build_array('Mona Lys · à vérifier')),
        jsonb_build_object('key', 'legal_blockers', 'label', 'Blocages connus', 'source', null, 'lines', '[]'::jsonb,
          'value', 'Rien à signaler')))))
$$;
grant execute on function pg_temp.brief_of(text, date) to authenticated;

insert into ids select k || '_brief', public.create_framing_brief(p.id, pg_temp.brief_of(p.title, p.due_date))
  from unnest(array['brief', 'plan', 'launched']) k join public.projects p on p.id = pg_temp.id_of(k);
insert into ids select k || '_val', public.send_framing_brief(pg_temp.id_of(k || '_brief'), null)
  from unnest(array['brief', 'plan', 'launched']) k;
reset role;

-- Claire validates the Brief of « Ciel ouvert » and « Minuit pile » -----------
select pg_temp.act_as(pg_temp.id_of('dg'));
select public.decide_framing_brief(pg_temp.id_of(k || '_val'), true, null, null)
  from unnest(array['plan', 'launched']) k;
reset role;

-- Lina launches the plan of « Minuit pile »: every workflow opens -------------
select pg_temp.act_as(pg_temp.id_of('cp'));
select public.launch_project_plan(pg_temp.id_of('launched'), jsonb_build_array(
  jsonb_build_object('column', 'focus', 'workflow', 'strategy', 'title', 'Stratégie',
                     'why', 'Choisir les leviers de la sortie.'),
  jsonb_build_object('column', 'focus', 'workflow', 'legal', 'title', 'Juridique',
                     'why', 'Sécuriser les droits avant la sortie.'),
  jsonb_build_object('column', 'focus', 'workflow', 'master', 'title', 'Master',
                     'why', 'Le mix est en cours.'),
  jsonb_build_object('column', 'next', 'workflow', 'design', 'title', 'Conception',
                     'dependsOn', jsonb_build_array('strategy')),
  jsonb_build_object('column', 'next', 'workflow', 'production', 'title', 'Production'),
  jsonb_build_object('column', 'next', 'workflow', 'activations', 'title', 'Activations'),
  jsonb_build_object('column', 'anticipate', 'workflow', 'distribution', 'title', 'Distribution',
                     'dependsOn', jsonb_build_array('master')),
  jsonb_build_object('column', 'anticipate', 'workflow', 'review', 'title', 'Suivi & bilan')));
reset role;

-- Moment « PDS Mic né d'une liste, titres neufs » (ticket du 09/12/2026, lot L6) ----------
-- Le parcours type d'Ibé, celui qui a cassé pendant la démo parce qu'il n'avait jamais été
-- joué : « la cheffe de projet lance → négociation → contrat → récupérer les sons (en
-- parallèle possible, session studio si besoin) → promo ; on peut ajouter ou retirer un
-- artiste en cours de route ». Une liste du Réseau « Artistes PDS Mic 7 » (cinq personnes,
-- deux seulement repérées), un projet collectif créé depuis elle, un titre neuf par artiste
-- du Catalogue (sans audio, sans compositeur ni auteur), ses deals ouverts tout seuls à des
-- stades différents, deux artistes ajoutés en route dont un retiré, un titre crédité, une
-- session studio, trois actions marketing de trois sortes. Tout par les vrais gestes, joué
-- par la bonne personne.
--
-- Le business manager (Malik) n'existe pas encore ici : le jeu Business le crée après ce
-- fichier. Les deals sont donc négociés par un compte « business » de plus, Yann Roche (même
-- droit de négocier, pas le poste de business manager : Malik restera le seul, et les deals
-- ajoutés ensuite lui iront tout seuls).

-- The business account that negotiates the deals of this moment.
create temp table mic_accounts (key text, email text, first_name text, last_name text, role text);
insert into mic_accounts values
  ('mic_yann', 'yann.roche@preprod.pds', 'Yann', 'Roche', 'business');
insert into ids select key, gen_random_uuid() from mic_accounts;
insert into auth.users (instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new)
select '00000000-0000-0000-0000-000000000000', ids.id, 'authenticated', 'authenticated',
       a.email, extensions.crypt(:'pw', extensions.gen_salt('bf')), now(),
       '{"provider": "email", "providers": ["email"]}',
       jsonb_build_object('first_name', a.first_name, 'last_name', a.last_name),
       now(), now(), '', '', '', ''
  from mic_accounts a join ids on ids.name = a.key;
insert into auth.identities (id, user_id, provider_id, identity_data, provider,
  last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), ids.id, ids.id::text,
       jsonb_build_object('sub', ids.id::text, 'email', a.email, 'email_verified', true),
       'email', now(), now(), now()
  from mic_accounts a join ids on ids.name = a.key;
update public.memberships m set status = 'approved', role = a.role
  from mic_accounts a join ids on ids.name = a.key
 where m.person_id = (select person_id from public.accounts where id = ids.id);
insert into ids select a.key || '_person', ac.person_id
  from mic_accounts a join ids on ids.name = a.key join public.accounts ac on ac.id = ids.id;

-- Catalogue: the house artist (main artist of a PDS Mic) and five artists ----------------
select pg_temp.act_as(pg_temp.id_of('dg'));
insert into public.artists (organization_id, name, relation)
select pg_temp.id_of('org'), v.name, v.relation
  from (values ('PDS', 'collaboration'), ('Sade Moreau', 'signed'), ('Noé Brandt', 'signed'),
               ('Kali Ndiaye', 'collaboration'), ('Zia Ferran', 'signed'),
               ('Tao Lenoir', 'signed')) as v (name, relation);
insert into ids select v.key, a.id
  from (values ('mic_a_house', 'PDS'), ('mic_a_sade', 'Sade Moreau'), ('mic_a_noe', 'Noé Brandt'),
               ('mic_a_kali', 'Kali Ndiaye'), ('mic_a_zia', 'Zia Ferran'),
               ('mic_a_tao', 'Tao Lenoir')) as v (key, name)
  join public.artists a on a.organization_id = pg_temp.id_of('org') and a.name = v.name;
reset role;

-- Réseau: the list « Artistes PDS Mic 7 », made by Yann, shared, validated by Claire -------
-- Five people: three artists of the Catalogue (Sade, Noé, Kali) and two spotted ones, who
-- have no page in the Catalogue yet (artist_id null).
select pg_temp.act_as(pg_temp.id_of('mic_yann'));
insert into public.network_contacts (organization_id, kind, name, roles, artist_id, city)
select pg_temp.id_of('org'), 'person', v.name, array['artist'], pg_temp.id_of(v.artist_key), v.city
  from (values ('Sade Moreau', 'mic_a_sade', 'Lyon'), ('Noé Brandt', 'mic_a_noe', 'Paris'),
               ('Kali Ndiaye', 'mic_a_kali', 'Marseille'), ('Lyse Orsini', 'none', 'Nantes'),
               ('Ravi Castel', 'none', 'Lille')) as v (name, artist_key, city);
insert into ids select 'mic_c_' || v.key, c.id
  from (values ('sade', 'Sade Moreau'), ('noe', 'Noé Brandt'), ('kali', 'Kali Ndiaye'),
               ('lyse', 'Lyse Orsini'), ('ravi', 'Ravi Castel')) as v (key, name)
  join public.network_contacts c on c.organization_id = pg_temp.id_of('org') and c.name = v.name
 where c.created_by = pg_temp.id_of('mic_yann_person');
insert into ids values ('mic_list', public.create_network_list(pg_temp.id_of('org'),
  'Artistes PDS Mic 7', true,
  array[pg_temp.id_of('mic_c_sade'), pg_temp.id_of('mic_c_noe'), pg_temp.id_of('mic_c_kali'),
        pg_temp.id_of('mic_c_lyse'), pg_temp.id_of('mic_c_ravi')]));
select public.set_network_list_look(pg_temp.id_of('mic_list'), 'microphone', null);
reset role;
select pg_temp.act_as(pg_temp.id_of('dg'));
select public.set_network_list_validated(pg_temp.id_of('mic_list'), true);
reset role;

-- The project « PDS Mic 7 », created from the list (what « Créer un projet à partir de la
-- liste » calls): PDS as main artist, the list's three Catalogue artists as guests, each on a
-- new title without a name, audio or credit. Transmitted to Lina, who accepts and sets the shoot.
select pg_temp.act_as(pg_temp.id_of('dg'));
insert into ids values ('mic', public.create_collective_project(
  pg_temp.id_of('org'), 'PDS Mic 7', 'content', pg_temp.id_of('mic_a_house'),
  pg_temp.id_of('cp_person'),
  p_due_date => (current_date + 70), p_budget_cents => 1200000,
  p_initial_context => 'Un freestyle par artiste de la liste, tournés le même jour et publiés chaque semaine.',
  p_creative_person_ids => array[pg_temp.id_of('da_person')],
  p_content_format_id => (select id from public.content_formats
                           where organization_id = pg_temp.id_of('org') and name = 'PDS Mic'),
  p_guest_artist_ids => array[pg_temp.id_of('mic_a_sade'), pg_temp.id_of('mic_a_noe'),
                              pg_temp.id_of('mic_a_kali')]));
reset role;
insert into ids select 'mic_a', id from public.project_assignments
 where project_id = pg_temp.id_of('mic') order by created_at desc limit 1;

-- The participation of an artist of the moment, his title, his live deal.
create function pg_temp.mic_part(p_key text) returns uuid language sql as $$
  select tp.id from public.title_participations tp
   where tp.project_id = pg_temp.id_of('mic') and tp.artist_id = pg_temp.id_of('mic_a_' || p_key) $$;
create function pg_temp.mic_title(p_key text) returns uuid language sql as $$
  select tp.title_id from public.title_participations tp
   where tp.project_id = pg_temp.id_of('mic') and tp.artist_id = pg_temp.id_of('mic_a_' || p_key) $$;
create function pg_temp.mic_deal(p_key text) returns uuid language sql as $$
  select d.id from public.deals d
   where d.project_id = pg_temp.id_of('mic') and d.artist_id = pg_temp.id_of('mic_a_' || p_key)
     and d.stage <> 'abandoned' $$;
grant execute on function pg_temp.mic_part(text), pg_temp.mic_title(text),
  pg_temp.mic_deal(text) to authenticated;
-- A call of a deal, held (days < 0) or planned (days > 0), as « Caler le call » writes it.
create function pg_temp.mic_call(p_key text, p_title text, p_days integer)
returns uuid language sql as $$
  select public.plan_deal_negotiation_call(p_title,
    date_trunc('day', now()) + p_days * interval '1 day' + interval '11 hours',
    date_trunc('day', now()) + p_days * interval '1 day' + interval '11 hours 30 minutes',
    p_deal_id => pg_temp.mic_deal(p_key)) $$;
grant execute on function pg_temp.mic_call(text, text, integer) to authenticated;

select pg_temp.act_as(pg_temp.id_of('cp'));
select public.respond_to_assignment(pg_temp.id_of('mic_a'), 'accepted');
-- The shoot in five weeks: each deal is due at S-3, three weeks before.
select public.set_project_deal_schedule(pg_temp.id_of('mic'), current_date + 35);
-- The three deals opened by themselves (« À contacter », nobody to negotiate: no business
-- manager yet) go to Yann, who answers by the accords date.
select public.transmit_participations(pg_temp.id_of('mic'),
  array[pg_temp.mic_part('sade'), pg_temp.mic_part('noe'), pg_temp.mic_part('kali')],
  pg_temp.id_of('mic_yann_person'), current_date + 14,
  'Freestyle pour PDS Mic 7 : premier contact à prendre cette semaine.');

-- Cadrage: sent by Lina, validated by Claire, then the plan launched ----------------------
select public.start_framing_without_call(pg_temp.id_of('mic'));
select public.start_stage(s.id)
  from public.project_stages s
  join public.stage_definitions d on d.id = s.stage_definition_id
 where d.key = 'framing' and s.state = 'not_started' and s.project_id = pg_temp.id_of('mic');
select pg_temp.answer(pg_temp.id_of('mic'), k, to_jsonb(v)) from (values
  ('objective', 'Faire de PDS Mic 7 le rendez-vous de la scène rap émergente : un freestyle par artiste, publiés chaque semaine.'),
  ('success_criteria', '100 000 vues cumulées sur les deux premières semaines et trois artistes repris par des playlists.'),
  ('main_priority', 'Tourner les trois freestyles le même jour, à la date prévue.'),
  ('current_state', 'Artistes choisis dans la liste du Réseau, aucun son enregistré.')) as a (k, v);
select pg_temp.answer(pg_temp.id_of('mic'), 'target_date', to_jsonb((current_date + 70)::text));
select pg_temp.answer(pg_temp.id_of('mic'), 'budget_envelope', to_jsonb(1200000));
select pg_temp.answer(pg_temp.id_of('mic'), k, '{"none": true}')
  from unnest(array['contributors', 'legal_blockers']) k;
insert into public.needs (organization_id, project_id, label, family) values
  (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'Clip', 'creation_content'),
  (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'Contenus réseaux sociaux', 'creation_content'),
  (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'Playlisting', 'promotion_distribution');
insert into public.framing_constraints (organization_id, project_id, type, text)
values (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'production', 'Tournage du clip limité à deux jours.');
insert into public.framing_legal_parties (organization_id, project_id, party_key, name, roles, document_status)
values (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'artist:' || pg_temp.id_of('mic_a_house'), 'PDS',
        array['Artiste principale'], 'to_verify');
-- The Brief frozen as buildBriefSnapshot does (brief_of above), in the words of this project.
insert into ids values ('mic_brief', public.create_framing_brief(pg_temp.id_of('mic'),
  replace(replace(replace(replace(replace(replace(
    pg_temp.brief_of('PDS Mic 7', (current_date + 70))::text,
    'Installer ce titre comme la sortie de référence de Mona Lys cette saison et élargir son public au-delà du rap.',
    'Faire de PDS Mic 7 le rendez-vous de la scène rap émergente : un freestyle par artiste, publiés chaque semaine.'),
    '500 000 écoutes en 8 semaines, 3 playlists éditoriales et un passage radio national.',
    '100 000 vues cumulées sur les deux premières semaines et trois artistes repris par des playlists.'),
    'Sortir à la date prévue avec le clip disponible dès le premier jour.',
    'Tourner les trois freestyles le même jour, à la date prévue.'),
    'Titre enregistré, mix en cours.',
    'Artistes choisis dans la liste du Réseau, aucun son enregistré.'),
    '"Single"', '"Compilation"'),
    'Mona Lys', 'PDS')::jsonb));
insert into ids values ('mic_val', public.send_framing_brief(pg_temp.id_of('mic_brief'), null));
reset role;
select pg_temp.act_as(pg_temp.id_of('dg'));
select public.decide_framing_brief(pg_temp.id_of('mic_val'), true, null, null);
reset role;
select pg_temp.act_as(pg_temp.id_of('cp'));
select public.launch_project_plan(pg_temp.id_of('mic'), jsonb_build_array(
  jsonb_build_object('column', 'focus', 'workflow', 'strategy', 'title', 'Stratégie',
                     'why', 'Choisir les leviers de la sortie.'),
  jsonb_build_object('column', 'focus', 'workflow', 'legal', 'title', 'Juridique',
                     'why', 'Sécuriser les droits avant la sortie.'),
  jsonb_build_object('column', 'focus', 'workflow', 'master', 'title', 'Master',
                     'why', 'Les sons sont à récupérer.'),
  jsonb_build_object('column', 'next', 'workflow', 'design', 'title', 'Conception',
                     'dependsOn', jsonb_build_array('strategy')),
  jsonb_build_object('column', 'next', 'workflow', 'production', 'title', 'Production'),
  jsonb_build_object('column', 'next', 'workflow', 'activations', 'title', 'Activations'),
  jsonb_build_object('column', 'anticipate', 'workflow', 'distribution', 'title', 'Distribution',
                     'dependsOn', jsonb_build_array('master')),
  jsonb_build_object('column', 'anticipate', 'workflow', 'review', 'title', 'Suivi & bilan')));
reset role;

-- Deals at different stages: Sade stays « À contacter » -----------------------------------
-- Noé: « Contacté », a call planned in three days (planning it moves the deal).
select pg_temp.act_as(pg_temp.id_of('mic_yann'));
select pg_temp.mic_call('noe', 'Call — Noé Brandt, premier contact', 3);
-- Kali: in negotiation after a first call.
select pg_temp.mic_call('kali', 'Premier call avec Kali Ndiaye', -9);
select public.set_deal_stage(pg_temp.mic_deal('kali'), 'negotiation', 'Premier call fait, elle veut voir le cachet.');
select public.set_deal_term(pg_temp.mic_deal('kali'), 'advance', '{"mode": "fee", "cents": 30000}', 'pds_proposal');
reset role;
-- Its date past, to see « Relancer » on her row. No gesture dates a deal in the past (the date
-- chosen is today or later): the accords date she missed is written as the deadline went by.
update public.deals set due_on = current_date - 4, due_notified_on = null
 where id = pg_temp.mic_deal('kali');

-- On the way: Zia and Tao are added, each on a new title (a deal each, by itself) -----------
select pg_temp.act_as(pg_temp.id_of('cp'));
insert into ids values ('mic_t_zia', public.add_project_title(pg_temp.id_of('mic')));
select public.add_title_participation(pg_temp.id_of('mic_t_zia'), pg_temp.id_of('mic_a_zia'));
insert into ids values ('mic_t_tao', public.add_project_title(pg_temp.id_of('mic')));
select public.add_title_participation(pg_temp.id_of('mic_t_tao'), pg_temp.id_of('mic_a_tao'));
select public.transmit_participations(pg_temp.id_of('mic'), array[pg_temp.mic_part('zia')],
  pg_temp.id_of('mic_yann_person'), current_date + 14, 'Ajoutée en cours de route.');
-- Tao leaves the project: his deal stops, « Retiré du projet ».
select public.set_title_participation_status(pg_temp.mic_part('tao'), 'withdrawn');
reset role;

-- Zia: the accord de principe, proposed by Yann, validated by Claire (the contract opens).
select pg_temp.act_as(pg_temp.id_of('mic_yann'));
select pg_temp.mic_call('zia', 'Call avec Zia Ferran', -5);
select public.set_deal_stage(pg_temp.mic_deal('zia'), 'negotiation', null);
select public.set_deal_term(pg_temp.mic_deal('zia'), 'advance', '{"mode": "fee", "cents": 40000}', 'confirmed');
select public.set_deal_term(pg_temp.mic_deal('zia'), 'territories', '{"text": "Monde"}', 'confirmed');
select public.set_deal_stage(pg_temp.mic_deal('zia'), 'agreement', 'Accord oral au téléphone.');
reset role;
select pg_temp.act_as(pg_temp.id_of('dg'));
select public.decide_deal_agreement(pg_temp.mic_deal('zia'), true, null);
reset role;

-- Sons: Zia's title is credited (her Juridique moves), Sade's gets a studio session --------
select pg_temp.act_as(pg_temp.id_of('cp'));
insert into ids values ('mic_m_zia', public.ensure_project_title_master(pg_temp.id_of('mic_t_zia')));
insert into public.master_contributors (organization_id, master_id, name, role) values
  (pg_temp.id_of('org'), pg_temp.id_of('mic_m_zia'), 'Zia Ferran', 'composer'),
  (pg_temp.id_of('org'), pg_temp.id_of('mic_m_zia'), 'Zia Ferran', 'lyricist');
-- Sade's title has no sound yet: the session starts its master (as the form does), no audio.
insert into ids values ('mic_m_sade', public.ensure_project_title_master(pg_temp.mic_title('sade')));
with s as (
  insert into public.master_sessions (organization_id, kind, session_date, starts_at, ends_at,
    studio, notes, status)
  values (pg_temp.id_of('org'), 'recording', current_date + 21, '14:00', '19:00', 'Studio Ressac',
          'Enregistrement du freestyle de Sade Moreau : le titre n''a pas encore de son.', 'planned')
  returning id),
t as (
  insert into public.master_session_titles (session_id, master_id, organization_id)
  select s.id, pg_temp.id_of('mic_m_sade'), pg_temp.id_of('org') from s returning 1),
p as (
  insert into public.master_session_projects (session_id, project_id, organization_id)
  select s.id, pg_temp.id_of('mic'), pg_temp.id_of('org') from s returning 1)
insert into public.master_session_artists (session_id, artist_id, organization_id)
select s.id, pg_temp.id_of('mic_a_sade'), pg_temp.id_of('org') from s;

-- Stratégie: three actions of three sorts, dated in J-n of the release ---------------------
-- A deadline (the cover), a launch (the clip), a period of ten days (the influence).
insert into public.strategy_deliverables (organization_id, project_id, title, action_type,
  timing_kind, release_offset_days) values
  (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'Pochette de la compilation', 'visual', 'deadline', -14),
  (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'Clip du premier freestyle', 'clip', 'launch', -7);
insert into public.levers (organization_id, project_id, label, family, state, action_type,
  timing_kind, release_offset_days, release_end_offset_days, no_deliverables)
values (pg_temp.id_of('org'), pg_temp.id_of('mic'), 'Influence', 'promotion_distribution',
        'selected', 'influence', 'period', -14, -4, true);
reset role;

commit;
