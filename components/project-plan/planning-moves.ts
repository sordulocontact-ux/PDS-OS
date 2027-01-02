// What a card moved on the Planning writes: the writes that already exist,
// nothing else.

import { moveMarketingAction } from "@/lib/marketing/actions/gestures";
import type { PlanningCard, PlanningData } from "@/lib/project-plan/planning";
import { setProjectDealSchedule } from "@/lib/projects/deal-schedule-actions";
import { dayOffset } from "@/lib/strategy/calendar";

type Dates = NonNullable<NonNullable<PlanningData["schedule"]>["schedule"]>;

export function writeMove(
  projectId: string,
  card: PlanningCard,
  // The shoot's dates, for who may change them.
  dates: Dates | null,
  to: { day: string; end: string | null },
) {
  if (card.action) {
    // The action keeps its J-n of its release: moved by as many days.
    const { ref, releaseId, offset, end } = card.action;
    const period = card.timing === "period" && end !== null;
    return moveMarketingAction(
      projectId,
      ref,
      releaseId,
      offset + dayOffset(to.day, card.day),
      undefined,
      period
        ? end + (to.end ? dayOffset(to.end, card.end ?? card.day) : 0)
        : null,
    );
  }
  if (!dates) return Promise.resolve({ ok: false as const, error: "" });
  return setProjectDealSchedule({
    projectId,
    shootOn: dates.shootOn,
    dealsDueOn: card.kind === "accords" ? to.day : dates.dealsDueOn,
    contractsDueOn: card.kind === "contracts" ? to.day : dates.contractsDueOn,
  });
}
