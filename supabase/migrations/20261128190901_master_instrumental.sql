-- « Instrumental » on a title's credits (Sacha, 28/11/2026, PDS MIC 3 subject
-- 01): a work without lyrics has no author, and that is not a gap. The flag
-- belongs to the master (the title in the Catalogue); the Titres block of a
-- collective reads it to call a title with a composer « Complet ».
--
-- Written like the other rights of the master: a column grant, RLS decides
-- (manage_catalog, a live master). No function: nothing to compute.
-- The SACEM bulletin and the Distribution already ask an author only when
-- there is one (formality_missing `v_has_author`, `hasSongwriter`).

alter table public.masters
  add column instrumental boolean not null default false;

grant update (instrumental) on public.masters to authenticated;
