import { LegalPointsFrame } from "@/components/legal/frieze/legal-points-frame";
import { LegalSonFrame } from "@/components/legal/frieze/legal-son-frame";
import { ProjectHeader } from "@/components/projects/project-header";
import type { StepSlots } from "@/components/shell/journey/step-panel";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { canEditProject } from "@/lib/projects/edit-access";
import type { LegalPointKey } from "@/lib/legal/points";
import { simplePoints } from "@/lib/legal/simple-points";
import {
  PROJECT_SCOPE,
  PROJECT_TITRE,
  scopeOfStep,
} from "@/lib/legal/title-groups";
import { legalTitleLayout } from "@/lib/legal/title-layout";

/**
 * The frame of a Juridique step (docs/VISION-UX.md § 4): a frieze of
 * points, then the open point alone (LegalPointsFrame, Sacha 03 and
 * 04/12/2026: no « Parcours » column). `stepKey`: a step of the Dossier, a
 * démarche (« person:<ref> ») or « ready »; `point`, the address of a
 * point at rest (« Accord », « Fiches », « Dossier »), without a step. When
 * the viewer acts, the whole content comes first as their gesture
 * (StepPanel `lead`).
 *
 * A project of its own (lib/legal/simple-points.ts): its Dossier's steps,
 * then « Dossier » once its plan is launched, Accord, Fiches, Répartition,
 * SACEM, Prêt pour la sortie; h1 = the open step's title (its due date
 * beside it), or the point's name for a point of lines; no arrow back
 * (opened from the navigation).
 *
 * A collective (proto « juridique-par-son », Proposition): « Projet » or a
 * son as a frieze of points (LegalSonFrame), chosen in the trail
 * (Juridique ▸ son ⌄ ▸ point); `titre` keeps the son of a step two sons
 * share (a guest of both).
 */
export async function LegalStepFrame({
  projectId,
  stepKey,
  titre = null,
  point = null,
  children,
  ...slots
}: StepSlots & {
  projectId: string;
  stepKey: string | null;
  titre?: string | null;
  point?: LegalPointKey | null;
  children?: React.ReactNode;
}) {
  const { steps, demarches, project, access } =
    await legalJourneyContext(projectId);
  const layout = project.collective ? await legalTitleLayout(projectId) : null;
  if (layout) {
    const scope = stepKey
      ? scopeOfStep(layout, stepKey, titre)
      : layout.scopes.find((s) =>
          titre === PROJECT_TITRE
            ? s.key === PROJECT_SCOPE
            : s.titleId === titre,
        );
    if (!scope) return null;
    return (
      <LegalSonFrame
        projectId={projectId}
        layout={layout}
        scope={scope}
        stepKey={stepKey}
        point={point}
        // Only the project's owner names a title (is_project_owner).
        canName={canEditProject(access, project)}
        {...slots}
      >
        {children}
      </LegalSonFrame>
    );
  }
  const { points, withoutAccord } = simplePoints(projectId, steps, demarches);
  const without = new Set(withoutAccord);
  return (
    <LegalPointsFrame
      projectId={projectId}
      points={points}
      steps={steps}
      folded={steps.filter((s) => without.has(s.key))}
      stepKey={stepKey}
      point={point}
      head={(shownPoint, shown) => (
        <ProjectHeader
          projectId={projectId}
          // The trail ends on the point, never on a démarche's title.
          steps={[]}
          // A point of one step is named as it, with its due date; a point
          // of lines by its own name.
          head={shownPoint?.lines ? undefined : (shown ?? undefined)}
          title={shownPoint?.lines ? shownPoint.label : undefined}
          extraCrumbs={
            shownPoint
              ? [{ label: shownPoint.label }]
              : shown
                ? [{ label: shown.title }]
                : []
          }
        />
      )}
      {...slots}
    >
      {children}
    </LegalPointsFrame>
  );
}
