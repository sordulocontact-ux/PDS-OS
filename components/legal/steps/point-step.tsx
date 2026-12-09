import { notFound, redirect } from "next/navigation";

import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { routes } from "@/lib/auth/redirects";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { scopeEntryHref, scopePoints } from "@/lib/legal/points";
import { simplePoints } from "@/lib/legal/simple-points";
import { PROJECT_SCOPE, PROJECT_TITRE } from "@/lib/legal/title-groups";
import { legalTitleLayout } from "@/lib/legal/title-layout";
import type { LegalPointRoute } from "@/lib/ui/legal-steps";

/**
 * A point of the Juridique's frieze at rest (`/legal/accords?titre=…`,
 * one card per person since 05/12/2026; a project of its own:
 * `/legal/accords`, `/legal/dossier`, Sacha
 * 04/12/2026): its lines, none open. A point of one step opens it; a point
 * the son or the project does not have (no guest, no fiche, a plan not
 * launched) opens the Juridique's entry.
 */
export async function PointStep({
  projectId,
  point,
  titre,
}: {
  projectId: string;
  point: LegalPointRoute;
  titre: string | null;
}) {
  const layout = await legalTitleLayout(projectId);
  if (!layout) {
    const { steps, demarches } = await legalJourneyContext(projectId);
    const own = simplePoints(projectId, steps, demarches).points.find(
      (p) => p.key === point,
    );
    if (!own) redirect(routes.projectLegal(projectId));
    if (own.steps.length === 1) redirect(own.steps[0].href);
    return (
      <LegalStepFrame projectId={projectId} stepKey={null} point={point} />
    );
  }
  const scope = layout.scopes.find((s) =>
    titre === PROJECT_TITRE || titre === null
      ? s.key === PROJECT_SCOPE
      : s.titleId === titre,
  );
  if (!scope) notFound();
  const shown = scopePoints(layout, scope).find((p) => p.key === point);
  if (!shown)
    redirect(scopeEntryHref(layout, scope) ?? routes.projectLegal(projectId));
  if (shown.steps.length === 1) redirect(shown.steps[0].href);
  return (
    <LegalStepFrame
      projectId={projectId}
      stepKey={null}
      titre={scope.titleId ?? PROJECT_TITRE}
      point={point}
    />
  );
}
