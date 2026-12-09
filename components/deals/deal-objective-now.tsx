import type { ReactNode } from "react";

import { DealObjectiveDecision } from "@/components/deals/deal-objective-decision";
import { DealObjectiveFacts } from "@/components/deals/deal-objective-facts";
import { DealObjectiveForm } from "@/components/deals/deal-objective-form";
import { nowHeading, nowSecondary } from "@/components/deals/now-classes";
import { NowFrame } from "@/components/shell/journey/now-card";
import {
  ResultBanner,
  UnlessResultBanner,
} from "@/components/shell/module/result-banner";
import { PageSection } from "@/components/shell/page-section";
import { ReturnCallout } from "@/components/ui/return-callout";
import { OBJECTIVE_RESULT_AT, type ObjectiveStep } from "@/lib/deals/objective";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { deals } from "@/lib/i18n/fr/deals";

const t = dealObjective;

/** Whether the objective takes the deal's « Maintenant » for the reader. */
export const objectiveTakesNow = (step: ObjectiveStep | null) =>
  Boolean(step && (step.asks || step.decides || step.waits));

/**
 * The negotiation objective in the deal's « Maintenant » (lot 1 of Ibé's
 * deal journey), before the call: its writer writes it (the reason of a
 * modification asked, signed, above the form; « Répondre et renvoyer à la
 * direction »), the direction reads it and decides, its writer waits for the
 * direction (« Caler le call » comes once it is validated). The result of the
 * last gesture is said here, above what follows.
 * The gesture stays in « Maintenant » whatever the stage in progress (a
 * gesture never leaves the page; it used to link to « À contacter »).
 * `section`: the gesture in the view « À contacter » once the deal is
 * further on, in the section « Objectif de négociation ». In « Maintenant »,
 * the objective is read without a frame of its own (no frame in a frame).
 */
export function DealObjectiveNow({
  dealId,
  step,
  section = false,
}: {
  dealId: string;
  step: ObjectiveStep;
  section?: boolean;
}) {
  const now = deals.page.now;
  const banner = <ResultBanner at={OBJECTIVE_RESULT_AT} />;
  const current = step.current;
  const frame = (children: ReactNode) =>
    section ? (
      <PageSection id="objectif" title={t.section}>
        <div className="flex flex-col gap-4">{children}</div>
      </PageSection>
    ) : (
      <NowFrame label={now}>{children}</NowFrame>
    );
  // The title is the section's own there.
  const heading = (title: string) =>
    !section && <h2 className={nowHeading}>{title}</h2>;
  if (step.decides && current)
    return frame(
      <>
        {banner}
        {heading(t.title.decide)}
        <DealObjectiveFacts
          objective={current}
          artist={step.artist}
          bare={!section}
        />
        <DealObjectiveDecision dealId={dealId} />
      </>,
    );
  if (step.asks) {
    const sentBack = current?.status === "changes_requested" ? current : null;
    return frame(
      <>
        {banner}
        {sentBack?.changesReason && (
          <ReturnCallout
            by={sentBack.decidedBy ?? t.next.direction}
            outcome={t.changes.outcome}
            note={sentBack.changesReason}
          />
        )}
        {heading(sentBack ? t.title.fix : t.title.write)}
        <DealObjectiveForm
          dealId={dealId}
          step={step}
          initial={sentBack}
          submitLabel={
            step.director
              ? t.buttons.validate
              : sentBack
                ? t.buttons.answer
                : t.buttons.send
          }
        />
      </>,
    );
  }
  if (step.waits && !section)
    return (
      <NowFrame label={now} quiet>
        {banner}
        {/* The banner already says who acts and on what. */}
        <UnlessResultBanner at={OBJECTIVE_RESULT_AT}>
          <p className={nowSecondary}>{t.wait}</p>
        </UnlessResultBanner>
      </NowFrame>
    );
  return null;
}
