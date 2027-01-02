import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { ActionDateGesture } from "@/components/marketing/action/action-date-gesture";
import { ActionFrieze } from "@/components/marketing/action/action-frieze";
import { ActivationPoint } from "@/components/marketing/action/activation-point";
import { FichePoint } from "@/components/marketing/action/fiche-point";
import {
  LockedPoint,
  WaitingLine,
} from "@/components/marketing/action/locked-point";
import {
  ProductionHead,
  ProductionNotices,
  ProductionPoint,
} from "@/components/marketing/action/production-point";
import { ObjectPage } from "@/components/marketing/plan/object-page";
import { StepResultProvider } from "@/components/shell/module/result-banner";
import { routes } from "@/lib/auth/redirects";
import { actionLabel } from "@/lib/journey/marketing";
import {
  entryPoint,
  pointOfSlug,
  POINT_SLUGS,
} from "@/lib/marketing/actions/href";
import {
  LEGACY_POINTS,
  PRODUCTION_POINTS,
} from "@/lib/marketing/actions/kinds";
import { findAction, loadMarketingActions } from "@/lib/marketing/actions/load";
import type { ActionPointKey } from "@/lib/marketing/actions/types";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { isLocked } from "@/lib/ui/journey";

/**
 * One action of the Marketing on its page, like a deal's (proto
 * marketing-action.html, Sacha 03/12/2026): its name, its frieze, then the
 * open point alone in full width (`?etape=`; without it, the point that
 * waits for the viewer, else the one in progress). Any piece's id leads
 * here (an activation, a Fiche, a production): the old addresses of the
 * Conception, the Production and the Activations land on their point.
 */
export default async function MarketingActionPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/marketing/actions/[actionId]">) {
  const [{ projectId, actionId }, query] = await Promise.all([
    params,
    searchParams,
  ]);
  if (!z.uuid().safeParse(actionId).success) notFound();
  await requireLaunchedProject(projectId);
  const actions = await loadMarketingActions(projectId);
  const action = findAction(actions, actionId);
  if (!action) redirect(routes.projectMarketing(projectId));
  const keys = action.points.map((p) => p.key);
  let asked = pointOfSlug(query.etape);
  // A former point (« Préparation », « Livraison », lot 3 of 05/12/2026)
  // opens the one that holds its steps; any production point of a lighter
  // journey (a cover), its « Versions ».
  if (asked && !keys.includes(asked))
    asked = keys.includes("versions")
      ? PRODUCTION_POINTS[asked] || LEGACY_POINTS[asked]
        ? "versions"
        : null
      : (LEGACY_POINTS[asked] ?? null);
  if (action.id !== actionId) {
    const etape = asked ? POINT_SLUGS[asked] : undefined;
    redirect(routes.projectMarketingAction(projectId, action.id, etape));
  }
  const open: ActionPointKey =
    asked && keys.includes(asked) ? asked : entryPoint(action);
  const point = action.points.find((p) => p.key === open) ?? action.points[0];
  const several = new Set(actions.map((a) => a.release.id ?? "")).size > 1;
  const deliverableId = action.refs.productionSheetId
    ? action.refs.strategyDeliverableId
    : null;
  const production = Boolean(PRODUCTION_POINTS[point.key]);
  const locked = isLocked(point.status);
  const others = point.actor && !point.actor.viewer && !locked;
  return (
    <ObjectPage
      projectId={projectId}
      title={actionLabel(action, several)}
      {...(action.title && {
        heading: action.name,
        titleAside: [action.title.name, action.title.artist]
          .filter(Boolean)
          .join(" · "),
      })}
      actions={
        <>
          {deliverableId && (
            <ProductionHead
              projectId={projectId}
              deliverableId={deliverableId}
            />
          )}
          {/* Its date, the project's owner and « ⋯ ». */}
          <ActionDateGesture projectId={projectId} action={action} />
        </>
      }
      frieze={
        <ActionFrieze projectId={projectId} action={action} open={point.key} />
      }
    >
      <StepResultProvider>
        {action.description && (
          <p className="text-[color:var(--text-secondary)]">
            {action.description}
          </p>
        )}
        {locked && <LockedPoint point={point} />}
        {others && point.actor && !production && point.key !== "fiche" && (
          <WaitingLine name={point.actor.name} todo={point.actor.todo} />
        )}
        {!locked && point.key === "fiche" && (
          <FichePoint projectId={projectId} action={action} point={point} />
        )}
        {!locked && production && deliverableId && (
          <ProductionNotices
            projectId={projectId}
            deliverableId={deliverableId}
          />
        )}
        {!locked && production && (
          <ProductionPoint
            projectId={projectId}
            action={action}
            point={point}
            query={query}
          />
        )}
        {!locked && !production && point.key !== "fiche" && (
          <ActivationPoint
            projectId={projectId}
            action={action}
            point={point}
          />
        )}
      </StepResultProvider>
    </ObjectPage>
  );
}
