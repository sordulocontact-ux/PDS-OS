import { notFound } from "next/navigation";

import { ProjectHeader } from "@/components/projects/project-header";
import { TitleScopeLine } from "@/components/projects/titles/title-scope";
import { ProjectNowCard } from "@/components/shell/journey/project-now-card";
import { loadActivationsBoard } from "@/lib/activations/board";
import { loadActivationFiche } from "@/lib/activations/fiche";
import { loadLevers } from "@/lib/activations/levers";
import { loadActivationPeople } from "@/lib/activations/people";
import { phaseLabel } from "@/lib/activations/phase";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { activationJourney } from "@/lib/i18n/fr/activation-journey";
import { activations } from "@/lib/i18n/fr/activations";
import { moduleFrame } from "@/lib/i18n/fr/module-frame";
import { activationsJourneys } from "@/lib/journey/activations";
import { canEditProject } from "@/lib/projects/edit-access";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { loadTitleScopes, scopeOf } from "@/lib/projects/title-scopes";
import { personName } from "@/lib/projects/types";
import { filterParamOf } from "@/lib/ui/filter-options";
import type { CrumbOption } from "@/lib/ui/module-frame";
import { viewHref } from "@/lib/ui/view-href";
import { allInOrder } from "@/lib/utils/parallel";

import { ActivationDetail, activationPill } from "./activation-detail";

const fr = { activations, activationJourney, moduleFrame };

const t = fr.activationJourney;

/**
 * One activation on its own page (Sacha 10/11/2026: an activation opens its
 * page, never below a list): the trail « Marketing / Activations /
 * <activation> », its double chevron switching to another activation;
 * « Maintenant » for the viewer's other gestures (this one's are in its
 * own); the activation over the whole width — its frieze, « Maintenant »,
 * its module, « Informations ». Its old sub-pages redirect to its anchors.
 */
export async function ActivationPageView({
  projectId,
  activationId,
  titleIds = [],
}: {
  projectId: string;
  activationId: string;
  // A collective (lot 10): the titles the list was filtered on (`?titre=`),
  // kept by the way back and the switch to another activation.
  titleIds?: string[];
}) {
  const [access, project, board, people, journeys, scopes] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
    loadActivationsBoard(projectId),
    loadActivationPeople(projectId),
    activationsJourneys(projectId),
    loadTitleScopes(projectId),
  ]);
  const open = board.summaries.find((a) => a.id === activationId);
  if (!open) notFound();
  const [levers, fiche] = await Promise.all([
    loadLevers(projectId, board.data.activations),
    loadActivationFiche(projectId, open.id, access),
  ]);
  const all = journeys.find((j) => j.part?.key === "activations")?.steps ?? [];
  // This activation's own lines are in its « Maintenant ».
  // Its first step is keyed by its id, the others by « id:line ».
  const steps = all.filter(
    (s) => s.key !== open.id && !s.key.startsWith(`${open.id}:`),
  );
  const viewerName =
    personName(access.firstName ?? "", access.lastName ?? "") || null;
  const titre = filterParamOf(titleIds);
  const options: CrumbOption[] = board.summaries.map((a) => ({
    key: a.id,
    label: a.title,
    href: viewHref(routes.projectActivation(projectId, a.id), { titre }),
    detail: [fr.activations.kinds[a.kind], phaseLabel(a)].join(" · "),
    current: a.id === open.id,
    mine: a.actions.filter((x) => x.who.viewer).length,
  }));
  return (
    <div className="flex flex-col gap-5">
      <ProjectHeader
        projectId={projectId}
        extraCrumbs={[{ label: open.title, options }]}
        back={
          titre
            ? {
                href: viewHref(routes.projectActivations(projectId), { titre }),
                label: fr.moduleFrame.backTo(t.crumb),
              }
            : undefined
        }
        // Its title is the page's (the header's), its state beside it.
        status={fiche ? activationPill(fiche.activation) : undefined}
      />
      {/* A collective: the titles it targets (lot 10). */}
      {scopes && (
        <TitleScopeLine
          action={{ projectId, activationId: open.id, name: open.title }}
          scope={scopeOf(scopes.activations, open.id)}
          titles={scopes.titles}
          canEdit={canEditProject(access, project)}
        />
      )}
      <ProjectNowCard
        projectId={projectId}
        steps={steps}
        viewerName={viewerName}
        moduleLabel={t.crumb}
        here={all}
      />
      {fiche && (
        <ActivationDetail
          fiche={fiche}
          access={access}
          people={people}
          briefVersion={levers.briefVersion}
        />
      )}
    </div>
  );
}
