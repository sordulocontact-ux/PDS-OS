import { requireApproved } from "@/lib/auth/dal";
import { loadMarketingReleases } from "@/lib/marketing/actions/releases";
import type { MarketingAction } from "@/lib/marketing/actions/types";
import { plancheTypeOf } from "@/lib/marketing/planche/types";
import { canEditProject } from "@/lib/projects/edit-access";
import { getProject } from "@/lib/projects/queries";
import { isStageValidated } from "@/lib/projects/types";

import { ActionDateMenu } from "./action-date-menu";

const laneKey = (id: string | null) => id ?? "project";

/**
 * « Changer la date » in the « ⋯ » of an action's page, for who may move it
 * on the Marketing page's Planche (its project's owner, the Stratégie
 * validated, an action written in the Brief and not done); nothing else.
 */
export async function ActionDateGesture({
  projectId,
  action,
}: {
  projectId: string;
  action: MarketingAction;
}) {
  const ref = action.refs.strategyDeliverableId
    ? { kind: "deliverable" as const, id: action.refs.strategyDeliverableId }
    : action.refs.leverIds.length === 1
      ? { kind: "lever" as const, id: action.refs.leverIds[0] }
      : null;
  if (!ref || action.done) return null;
  const [access, project, releases] = await Promise.all([
    requireApproved(),
    getProject(projectId),
    loadMarketingReleases(projectId),
  ]);
  if (
    !project ||
    !isStageValidated(project.stages, "launch_strategy") ||
    !canEditProject(access, project)
  )
    return null;
  const list = releases.list.length > 0 ? releases.list : [releases.main];
  const type = plancheTypeOf(action.type);
  return (
    <ActionDateMenu
      projectId={projectId}
      actionRef={ref}
      lanes={list.map((r) => ({
        key: laneKey(r.id),
        name: r.name,
        date: r.date,
      }))}
      values={{
        type,
        name: action.name,
        lane: laneKey(action.release.id),
        offset: action.offsetDays,
        budget: "",
        timing: action.timing,
        end: action.endOffsetDays,
      }}
    />
  );
}
