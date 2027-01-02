import { IconCalendarDays } from "nucleo-sharp-essential";

import { Avatar } from "@/components/ui/avatar";
import { requireApproved } from "@/lib/auth/dal";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { todayInParis } from "@/lib/insights/dates";
import { actionLate } from "@/lib/marketing/actions/href";
import { loadMarketingReleases } from "@/lib/marketing/actions/releases";
import { removableLine } from "@/lib/marketing/actions/removable";
import { actionLine } from "@/lib/marketing/actions/removal";
import {
  actionName,
  type MarketingAction,
} from "@/lib/marketing/actions/types";
import { plancheTypeOf } from "@/lib/marketing/planche/types";
import { canEditProject } from "@/lib/projects/edit-access";
import { getProject } from "@/lib/projects/queries";
import { isStageValidated } from "@/lib/projects/types";
import { cn } from "@/lib/utils";
import { formatDay, formatShortDay } from "@/lib/utils/day";

import { ActionDateMenu } from "./action-date-menu";
import { ActionMore } from "./action-more";

const t = marketingPlanche.head;
const laneKey = (id: string | null) => id ?? "project";

/**
 * The right of the head of an action's page (proto « Marketing d'un PDS Mic »
 * v6): its date, the project's owner (said, never changed here) and « ⋯ ».
 * The date moves and « Retirer du plan » shows for who may write the plan:
 * the project's owner, the Stratégie validated.
 */
export async function ActionDateGesture({
  projectId,
  action,
}: {
  projectId: string;
  action: MarketingAction;
}) {
  const [access, project] = await Promise.all([
    requireApproved(),
    getProject(projectId),
  ]);
  if (!project) return null;
  const editable =
    isStageValidated(project.stages, "launch_strategy") &&
    canEditProject(access, project);
  const ref = editable && !action.done ? actionLine(action.refs) : null;
  const [releases, removable] = await Promise.all([
    ref ? loadMarketingReleases(projectId) : null,
    editable ? removableLine(action) : null,
  ]);

  const text = !action.date
    ? t.undated
    : action.endDate
      ? t.period(
          formatShortDay(action.date, { bare: true }),
          formatDay(action.endDate),
        )
      : formatDay(action.date);
  const late = actionLate(action, todayInParis());
  const date = (
    <span
      className={cn(
        "flex items-center gap-2",
        late && "text-[color:var(--error)]",
      )}
    >
      <IconCalendarDays aria-hidden className="size-4" />
      {text}
    </span>
  );
  const said = late ? t.late(text) : text;

  // A collective shows its releases as one: that one only, dated as the
  // action counts, and the release it is written with kept.
  const list = !releases
    ? []
    : releases.collective
      ? [action.release]
      : releases.list.length > 0
        ? releases.list
        : [releases.main];
  const type = plancheTypeOf(action.type);
  return (
    <>
      {ref && releases ? (
        <ActionDateMenu
          projectId={projectId}
          actionRef={ref}
          releaseId={releases.collective ? action.releaseRowId : undefined}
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
          label={t.changeDate(said)}
        >
          {date}
        </ActionDateMenu>
      ) : (
        date
      )}
      {project.ownerName && (
        <span
          className="flex items-center gap-2"
          aria-label={t.owner(project.ownerName)}
          role="group"
        >
          <Avatar
            name={project.ownerName}
            pictureUrl={null}
            className="size-6"
          />
          {project.ownerName}
        </span>
      )}
      {removable && (
        <ActionMore
          projectId={projectId}
          actionId={action.id}
          name={actionName(action)}
        />
      )}
    </>
  );
}
