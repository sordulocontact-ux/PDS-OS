import { notFound, redirect } from "next/navigation";

import { WorkflowLocked } from "@/components/plan/workflow-locked";
import { DistributionReleaseProvider } from "@/components/distribution/frame/release-scope";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { distribution } from "@/lib/i18n/fr/distribution";
import { requireApproved } from "@/lib/auth/dal";
import { collectiveReleases } from "@/lib/i18n/fr/collective-releases";
import { workflowGate } from "@/lib/plan/queries";
import { getProject } from "@/lib/projects/queries";
import type { ProjectDetail } from "@/lib/projects/types";
import { loadCollectiveReleases } from "@/lib/release/collective-releases";
import type { CrumbOption } from "@/lib/ui/module-frame";
import { ProjectHeader } from "@/components/projects/project-header";
import { JourneyLayout } from "@/components/shell/journey/journey-layout";
import { JourneyStepsFrieze } from "@/components/shell/journey/journey-steps-frieze";
import { PageAsideHost } from "@/components/shell/page-aside";
import { AnomaliesSection } from "@/components/distribution/anomalies-section";
import { prepareNextOf } from "@/components/distribution/dossier/prepare-next-link";
import { AnomaliesAside } from "@/components/distribution/frame/anomalies-aside";
import { ModuleAttention } from "@/components/shell/module/module-attention";
import { DistributionRolesButton } from "@/components/distribution/frame/distribution-roles";
import { distributionPoints } from "@/lib/distribution/frieze-points";
import { distributionStatus } from "@/lib/distribution/journey";
import {
  distributionContext,
  distributionLaunched,
  type DistributionContext,
} from "@/lib/distribution/journey-context";
import { anomalyMasterId, isOpen } from "@/lib/distribution/anomalies";
import { platformLabel } from "@/lib/distribution/platforms";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { withRelease } from "@/lib/distribution/scope";
import {
  DISTRIBUTION_STEPS,
  distributionStepHref,
  type DistributionStep,
} from "@/lib/ui/distribution-steps";
import type { ModuleFact } from "@/lib/ui/module-frame";
import { stepChoiceKey } from "@/lib/step-tools/model";
import { workflowStatusTone } from "@/lib/ui/state-tones";
import { formatDay } from "@/lib/utils/day";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney;

/**
 * The dates the Distribution hangs on: the Master final and the release
 * (Sacha, 27/11/2026: no « « Néons » · artiste · format », the project's bar
 * and the trail name them, nor « Distributeur The Orchard », always the same).
 */
function factsOf(ctx: DistributionContext): ModuleFact[] {
  const { dates } = ctx;
  return [
    ...(dates.masterFinal
      ? [
          {
            key: "master",
            label: t.facts.masterFinal,
            value: formatDay(dates.masterFinal.date),
          },
        ]
      : []),
    ...(dates.release
      ? [
          {
            key: "release",
            label: t.facts.release,
            value: formatDay(dates.release.date),
          },
        ]
      : []),
  ];
}

/**
 * The frame of every Distribution page (docs/VISION-UX.md § 4,
 * JourneyLayout with its frieze, Sacha 04/12/2026): the head (h1 = the
 * step's title, its due date, the module's facts, « Anomalies » and « Qui
 * fait quoi » on its right), the frieze of the seven steps, then the open
 * step alone, full width. The view of the anomalies keeps the module's head
 * (« Distribution », its state, its facts), the arrow before it back to the
 * steps. A collective's release, entered from « Sorties », has the arrow
 * back to that list (Sacha, 04/12/2026). Before the plan is launched, the
 * module's lock leads to the plan.
 */
export async function DistributionFrame({
  projectId,
  releaseId: named = null,
  shownKey,
  children,
}: {
  projectId: string;
  // A collective's release (lot 15, `?sortie=`); none: a simple project.
  releaseId?: string | null;
  // The step shown on the right; none for a view.
  shownKey?: string;
  children: (ctx: DistributionContext) => React.ReactNode;
}) {
  // A collective's Distribution is a release's (lot 15): without one named,
  // its entry decides (its only release, else « Sorties »: Sacha,
  // 28/11/2026, never one chosen by the code). A release not of the project
  // is not found.
  const read = await getProject(projectId);
  if (read?.collective && !named) redirect(routes.projectRelease(projectId));
  const releaseId = named;
  const ctx = await distributionContext(
    projectId,
    read?.collective ? releaseId : null,
  );
  if (!ctx && read?.collective && (await distributionLaunched(projectId)))
    notFound();
  if (!ctx)
    return (
      <WorkflowLocked
        projectId={projectId}
        title={t.module}
        gate={read && (await workflowGate(read, "distribution"))}
      />
    );
  const scope = ctx.releaseId;
  const status = distributionStatus(ctx.steps);
  // A collective: its release in the trail, the others to choose from
  // (Maël 23/11/2026, « 1 par son », as the Master's titles).
  const crumbs =
    read?.collective && ctx.release
      ? [
          await releaseCrumb(
            read,
            ctx.release.id,
            ctx.release.label,
            DISTRIBUTION_STEPS.find((key) => key === shownKey),
          ),
        ]
      : undefined;
  const open = ctx.anomalies.filter(isOpen).length;
  // Four points, not seven (audit du 04/12/2026): each the group of steps
  // it holds.
  const frieze = distributionPoints(ctx.steps, shownKey ?? null);
  // A collective's release keeps its own blockers and notes (lot 15).
  const stepRef = {
    projectId,
    module: "distribution" as const,
    stepKey: shownKey ?? ctx.steps[0]?.key ?? "prep",
    subjectId: scope,
  };
  const choices = ctx.steps.map((s) => ({
    key: stepChoiceKey({
      module: "distribution",
      stepKey: s.key,
      subjectId: scope,
    }),
    label: s.title,
  }));
  // « Anomalies » in the head, in outline beside « Qui fait quoi »; the list
  // opens in a frame anchored at the right (audit du 04/12/2026, D-G10).
  const anomaliesLink = (
    <AnomaliesAside key="anomalies" open={open}>
      <AnomaliesSection
        projectId={projectId}
        anomalies={ctx.anomalies}
        platforms={ctx.platforms.platforms.map((p) => ({
          key: p.platform,
          name: platformLabel(p),
        }))}
        masterId={anomalyMasterId(ctx.project.masters)}
        releaseId={ctx.releaseId}
        uncheckedChecks={
          ctx.view.checks.filter((c) => c.result === "unchecked").length
        }
        canCheck={ctx.platforms.canCheck}
        prepare={prepareNextOf(ctx)}
      />
    </AnomaliesAside>
  );
  const roles = <DistributionRolesButton key="roles" ctx={ctx} />;
  // A release archived or its title abandoned: read only (lot 15).
  const readOnly = ctx.release?.readOnly ? (
    <ToneCallout tone="neutral">
      {fr.distribution.validation.gate.readOnly[ctx.release.readOnly]}
    </ToneCallout>
  ) : null;
  // Blockers and noted information of the module (sub-lot C6).
  const attention = (
    <ModuleAttention
      stepRef={stepRef}
      modules={["distribution"]}
      steps={choices}
      ofSubject
    />
  );
  const shown = ctx.steps.find((s) => s.key === shownKey);
  // The Préparation and the Paramètres have no page of their own any more
  // (lot 7): the trail ends on the Dossier, never on them.
  const headSteps = ctx.steps.filter(
    (s) => s.key !== "prep" && s.key !== "params",
  );
  if (!shown)
    return (
      <DistributionReleaseProvider releaseId={scope}>
        <div className="flex flex-col gap-5">
          <ProjectHeader
            projectId={projectId}
            title={t.module}
            status={{
              label: t.status[status],
              tone: workflowStatusTone[status],
            }}
            facts={factsOf(ctx)}
            steps={headSteps}
            extraCrumbs={crumbs}
            // Back to the step that waits (« ← Parcours » before the
            // frieze, 04/12/2026).
            back={{
              href: withRelease(routes.projectRelease(projectId), scope),
              label: t.backToSteps,
            }}
            actions={roles}
          />
          {attention}
          {readOnly}
          {children(ctx)}
        </div>
      </DistributionReleaseProvider>
    );
  return (
    <DistributionReleaseProvider releaseId={scope}>
      {/* The anomalies' frame opens at the right of the step (PageAside). */}
      <div className="flex min-w-0 items-start gap-6">
        <div className="min-w-0 flex-1">
          <JourneyLayout
            frieze={
              <JourneyStepsFrieze
                steps={frieze.points}
                open={frieze.open}
                compact
              />
            }
            head={
              <>
                <ProjectHeader
                  projectId={projectId}
                  head={shown}
                  facts={factsOf(ctx)}
                  steps={headSteps}
                  extraCrumbs={crumbs}
                  back={
                    crumbs
                      ? {
                          href: routes.projectReleases(projectId),
                          label: t.backToList,
                        }
                      : undefined
                  }
                  // Nothing sent nor declared: no empty list to open.
                  actions={
                    ctx.anomalies.length > 0 || ctx.view.versions.length > 0
                      ? [anomaliesLink, roles]
                      : [roles]
                  }
                />
                {attention}
                {readOnly}
              </>
            }
          >
            {children(ctx)}
          </JourneyLayout>
        </div>
        <PageAsideHost />
      </div>
    </DistributionReleaseProvider>
  );
}

/** The release shown, with the collective's other live releases to choose
 * from, with where its deposit stands: each opens on the step shown here,
 * else on the step that waits there (/release?sortie=). A title's release: its name opens the title's
 * page (« Titres », Maël 25/11/2026); the compilation has no page. */
async function releaseCrumb(
  project: ProjectDetail,
  releaseId: string,
  label: string,
  shownKey?: DistributionStep,
): Promise<{ label: string; href?: string; options?: CrumbOption[] }> {
  const access = await requireApproved();
  const { releases } = await loadCollectiveReleases(project, access);
  const titleId = releases.find((r) => r.id === releaseId)?.titleId;
  const crumb = {
    label,
    href: titleId ? routes.projectTrack(project.id, titleId) : undefined,
  };
  const live = releases.filter((r) => !r.abandoned || r.id === releaseId);
  if (live.length < 2) return crumb;
  const words = collectiveReleases.distribution;
  return {
    ...crumb,
    options: live.map((r) => ({
      key: r.id,
      label: r.label,
      href: shownKey
        ? distributionStepHref(project.id, shownKey, r.id)
        : withRelease(routes.projectRelease(project.id), r.id),
      detail: words[r.distribution.key](r.distribution.number),
      current: r.id === releaseId,
      done: r.distribution.key === "closed",
    })),
  };
}
