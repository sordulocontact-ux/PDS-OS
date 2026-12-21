import { LegalPointsFrame } from "@/components/legal/frieze/legal-points-frame";
import { ProjectHeader } from "@/components/projects/project-header";
import { TitleHeading } from "@/components/projects/titles/title-heading";
import type { StepSlots } from "@/components/shell/journey/step-panel";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalJourney } from "@/lib/i18n/fr/legal-journey";
import { legalParticipations } from "@/lib/i18n/fr/legal-participations";
import {
  scopeEntryHref,
  scopePoints,
  type LegalPointKey,
} from "@/lib/legal/points";
import {
  stepFinished,
  type LegalScope,
  type TitleLayout,
} from "@/lib/legal/title-groups";
import type { CrumbOption } from "@/lib/ui/module-frame";
import { legalParticipationsHref } from "@/lib/ui/legal-steps";

const fr = { legalDemarches, legalJourney, legalParticipations };

/**
 * A collective's Juridique, « Projet » or a son, as a deal's page (proto
 * « juridique-par-son », Proposition, Sacha 03/12/2026): the trail
 * (Juridique / son ⌄ / point), its name as h1, the frieze of its points,
 * then the open point alone, full width — no « Parcours » column
 * (LegalPointsFrame, shared with a project of its own since 04/12/2026).
 */
export async function LegalSonFrame({
  projectId,
  layout,
  scope,
  stepKey,
  point = null,
  canName = false,
  children,
  ...slots
}: StepSlots & {
  projectId: string;
  // The viewer writes the project: a son's h1 names or renames it in place,
  // as on the title's page (« Titre de J4y (à nommer) » named where it is
  // read, Sacha 17/12/2026).
  canName?: boolean;
  layout: TitleLayout;
  scope: LegalScope;
  stepKey: string | null;
  point?: LegalPointKey | null;
  children?: React.ReactNode;
}) {
  // The agreements that ask nothing, folded at the foot of « Accord »
  // (« Sans accord · 2 »); one of them open shows « Accord ».
  const without = new Set(layout.withoutAccord);
  return (
    <LegalPointsFrame
      projectId={projectId}
      points={scopePoints(layout, scope)}
      steps={scope.steps}
      folded={scope.steps.filter((s) => without.has(s.key))}
      stepKey={stepKey}
      point={point}
      head={(shownPoint) => (
        <ProjectHeader
          projectId={projectId}
          // The trail ends on the point, never on a démarche's title.
          steps={[]}
          // A page one enters from the list of sons: the arrow before its
          // name goes back to it (Sacha, 04/12/2026).
          back={{
            href: routes.projectLegal(projectId),
            label: fr.legalJourney.backToList,
          }}
          title={
            scope.abandoned
              ? fr.legalDemarches.groups.abandoned(scope.label)
              : scope.label
          }
          heading={
            canName && scope.titleId && !scope.abandoned ? (
              <TitleHeading
                projectId={projectId}
                titleId={scope.titleId}
                label={scope.label}
                workingTitle={scope.workingTitle}
                masterName={scope.masterName}
                canEdit
              />
            ) : undefined
          }
          extraCrumbs={[
            scopeCrumb(layout, scope),
            ...(shownPoint ? [{ label: shownPoint.label }] : []),
          ]}
          // Each participation's contract and deal (lot 11), on every page
          // of a collective's Juridique, as quiet as « Qui fait quoi ».
          actions={
            <ViewLink
              key="participations"
              href={legalParticipationsHref(projectId)}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <ButtonRoll>{fr.legalParticipations.link}</ButtonRoll>
            </ViewLink>
          }
        />
      )}
      {...slots}
    >
      {children}
    </LegalPointsFrame>
  );
}

/** The scope shown, in the trail, with the others to choose from
 * (« Projet », then each son): each opens on its point that waits for the
 * viewer, a closed son on the Dossier; done when all its steps are, the
 * viewer's steps counted. A son's name opens its page (« Titres », Maël
 * 25/11/2026). */
function scopeCrumb(
  layout: TitleLayout,
  scope: LegalScope,
): { label: string; href?: string; options?: CrumbOption[] } {
  const crumb = {
    label: scope.label,
    href: scope.titleId
      ? routes.projectTrack(layout.projectId, scope.titleId)
      : undefined,
  };
  if (layout.scopes.length < 2) return crumb;
  return {
    ...crumb,
    options: layout.scopes.flatMap((s) => {
      const href = scopeEntryHref(layout, s);
      if (!href) return [];
      const mine = s.steps.filter((step) => step.actor?.viewer).length;
      return [
        {
          key: s.key,
          // An abandoned title says it, never a green check (audit du
          // 29/11/2026).
          label: s.abandoned
            ? fr.legalDemarches.groups.abandoned(s.label)
            : s.label,
          href,
          current: s.key === scope.key,
          done: !s.abandoned && s.steps.every(stepFinished),
          ...(mine > 0 && { mine }),
        },
      ];
    }),
  };
}
