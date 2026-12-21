import ProjectLegalPage from "@/app/(app)/app/projects/[projectId]/legal/[[...step]]/page";
import { LEGAL_ACCORDS_SEGMENT } from "@/lib/ui/legal-steps";

// « Accords » (/legal/accords and a person's card, /legal/accords/<ref>) in
// a segment of its own, rendered by the Juridique's page as before. Why
// (Sacha, 17/12/2026: « chaque fois que je change d'artiste, ça fait
// charger toute la page »): under the catch-all [[...step]], going from one
// person to another changed the Juridique's own segment, and its
// loading.tsx replaced the whole page — frieze and cards included — by its
// placeholder. Here only `[[...ref]]` changes, with no loading.tsx between:
// the page stays on screen, the detail fading (CardTabs `data-pending`),
// until the new person's is there. The folder's name is
// LEGAL_ACCORDS_SEGMENT.
export default async function LegalAccordsPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/legal/accords/[[...ref]]">) {
  const { projectId, ref } = await params;
  return ProjectLegalPage({
    params: Promise.resolve({
      projectId,
      step: [LEGAL_ACCORDS_SEGMENT, ...(ref ?? [])],
    }),
    searchParams,
  });
}
