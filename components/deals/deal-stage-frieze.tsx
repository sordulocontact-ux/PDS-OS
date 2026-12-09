import { StepFrieze } from "@/components/ui/step-frieze";
import { dealStageHref } from "@/lib/deals/stage-views";
import {
  MOVABLE_DEAL_STAGES,
  type Deal,
  type DealEvent,
  type DealStage,
  type MovableDealStage,
} from "@/lib/deals/types";
import { deals as t } from "@/lib/i18n/fr/deals";
import { formatShortDay } from "@/lib/utils/day";

/** The deal's stages as a frieze of points, each reached one with its day
 * (its journal, the latest first); signed, all done. Each stage is a link to
 * its view (Sacha 01/12/2026), the one shown underlined (`view`). Abandoned:
 * none (the word is beside the title, the whole deal below). */
export function DealStageFrieze({
  deal,
  events,
  view,
}: {
  deal: Deal;
  events: DealEvent[];
  view: MovableDealStage | null;
}) {
  if (deal.stage === "abandoned" || !view) return null;
  const index =
    deal.stage === "signed"
      ? MOVABLE_DEAL_STAGES.length
      : MOVABLE_DEAL_STAGES.indexOf(deal.stage);
  const reached = (stage: DealStage) => {
    const at = events.find((e) => e.toStage === stage)?.createdAt;
    return at ? formatShortDay(at, { bare: true }) : null;
  };
  return (
    <StepFrieze
      label={t.page.frieze}
      doneLabel={t.page.stageReached}
      open={view}
      steps={MOVABLE_DEAL_STAGES.map((stage, i) => ({
        key: stage,
        label: t.stages[stage],
        state:
          i < index || deal.stage === "signed"
            ? "done"
            : i === index
              ? "current"
              : "todo",
        date: i <= index ? reached(stage) : null,
        href: dealStageHref(deal, stage),
      }))}
    />
  );
}
