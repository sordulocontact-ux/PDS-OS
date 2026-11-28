-- Retours d'Ibé « PDS MIC 3 » (15/11/2026), sujet 02: the Cadrage's legal frame
-- asks each artist the nature of their contract (licence, coproduction,
-- participation / featuring, licence of the instrumental, other), the same
-- nature the Juridique reads. One source: the Juridique's decision of each
-- person (legal_agreement_decisions, its need legal_agreement_needs, its
-- reason legal_no_agreement_reasons, 20261128190101), written through
-- decide_legal_agreement by the Cadrage as by the Juridique. No second nature
-- is kept anywhere; framing_legal_parties keeps the person who answers for
-- the dossier (« Responsable du dossier ») and, for the parties that are not
-- artists (a studio, a photographer), their document status and relation.
--
-- Those tables are read under manage_legal only. The Cadrage and its Brief
-- are read by every member who sees the project, and the Cadrage cannot be
-- complete while a contract is not decided: without this, a creative
-- director would read every artist « à choisir » and the step as open. So
-- the decision of each person is read here, for whoever sees the project,
-- without what stays the Juridique's (reasons, fees, templates): its kind,
-- its nature, whether its contract was generated; the project's default
-- natures; whether the Juridique confirmed the dossier. Nothing is written.

create or replace function public.project_agreement_natures(p_project_id uuid)
returns table (
  source text,
  person_key text,
  contact_id uuid,
  decision text,
  nature text,
  contract_type text,
  generated boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  -- A decision saved alone, by person (with or without a contact).
  select 'decision', d.person_key, d.contact_id, d.decision, d.nature, null::text, false
    from public.legal_agreement_decisions d
   where d.project_id = p_project_id and public.can_see_project(p_project_id)
  union all
  -- An agreement approved for a contact (its nature, else its contract type).
  select 'need', null, n.contact_id, 'agreement', n.agreement_nature, n.contract_type,
         n.contract_id is not null
    from public.legal_agreement_needs n
   where n.project_id = p_project_id and public.can_see_project(p_project_id)
  union all
  -- « Pas d'accord nécessaire » for a contact (its reason stays the Juridique's).
  select 'reason', null, r.contact_id, 'not_needed', null, null, false
    from public.legal_no_agreement_reasons r
   where r.project_id = p_project_id and public.can_see_project(p_project_id)
  union all
  -- The project's default natures: a guest artist's, a beatmaker's.
  select 'rule_artist', null, null, null, p.artist_nature, null, false
    from public.legal_project_rules p
   where p.project_id = p_project_id and p.artist_nature is not null
     and public.can_see_project(p_project_id)
  union all
  select 'rule_beatmaker', null, null, null, p.beatmaker_nature, null, false
    from public.legal_project_rules p
   where p.project_id = p_project_id and p.beatmaker_nature is not null
     and public.can_see_project(p_project_id)
  union all
  -- The Juridique's confirmation of the dossier: its validation.
  select 'intake', null, null, i.status, null, null, false
    from public.legal_intakes i
   where i.project_id = p_project_id and public.can_see_project(p_project_id);
$$;

comment on function public.project_agreement_natures(uuid) is
  'PDS MIC 3 (02): the contractual decision of each person of a project as the Juridique holds it (kind and nature only), for whoever sees the project: the Cadrage''s legal frame and its Brief read it. Read-only.';

revoke execute on function public.project_agreement_natures(uuid) from public, anon;
grant execute on function public.project_agreement_natures(uuid) to authenticated;
