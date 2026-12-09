-- Retombées presse : une parution, pas une personne (Sacha, 07/12/2026, proto du parcours
-- Marketing validé). Une retombée = un article, une interview, un passage radio ou une
-- chronique obtenus grâce à la campagne. Ce qui existait déjà la porte : le média (la
-- cible, target_id), la date (declared_on), le lien (url). Seul son type manque : une
-- colonne de plus. Le lien devient facultatif pour une retombée qui dit son média, son
-- type et sa date (une interview radio n'a pas toujours de lien).
-- La règle d'Ibé (MKT-ACT-001 : pas de clôture sans au moins une retombée) est inchangée.
alter table public.activation_evidence
  add column coverage_type text
  constraint activation_evidence_coverage_type_check
    check (coverage_type is null
           or (kind = 'coverage' and coverage_type in ('article', 'interview', 'radio', 'review')));
grant select (coverage_type), insert (coverage_type) on public.activation_evidence to authenticated;

alter table public.activation_evidence drop constraint activation_evidence_something_check;
alter table public.activation_evidence add constraint activation_evidence_something_check
  check (url is not null or file_id is not null
         or (declaration_note is not null and btrim(declaration_note) <> '')
         or (kind = 'coverage' and coverage_type is not null and target_id is not null
             and declared_on is not null));
