import { StepFrieze, type FriezeStep } from "@/components/ui/step-frieze";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { actionPointHref } from "@/lib/marketing/actions/href";
import type {
  ActionPointKey,
  MarketingAction,
} from "@/lib/marketing/actions/types";
import { OPEN_STATUSES } from "@/lib/ui/journey";
import { formatShortDay } from "@/lib/utils/day";

const t = marketingActions;

/** An action's frieze (StepFrieze, like a deal's): each point a link to
 * its view, the open one ringed, the viewer's in the selection colour. */
export function ActionFrieze({
  projectId,
  action,
  open,
}: {
  projectId: string;
  action: MarketingAction;
  open: ActionPointKey;
}) {
  const steps: FriezeStep[] = action.points.map((p) => ({
    key: p.key,
    label: p.label,
    state:
      p.status === "done"
        ? "done"
        : OPEN_STATUSES.includes(p.status)
          ? "current"
          : "todo",
    date:
      p.status === "done" && p.doneAt
        ? formatShortDay(p.doneAt, { bare: true })
        : null,
    href: actionPointHref(projectId, action.id, p.key),
    mine: Boolean(p.actor?.viewer) && OPEN_STATUSES.includes(p.status),
  }));
  return (
    <StepFrieze
      label={t.frieze.label}
      doneLabel={t.frieze.done}
      steps={steps}
      open={open}
    />
  );
}
