"use client";

import { useState } from "react";

import { DealObjectiveFacts } from "@/components/deals/deal-objective-facts";
import { DealObjectiveForm } from "@/components/deals/deal-objective-form";
import { PageSection } from "@/components/shell/page-section";
import { ResultBanner } from "@/components/shell/module/result-banner";
import { Button } from "@/components/ui/button";
import { ReturnCallout } from "@/components/ui/return-callout";
import { StatusBadge } from "@/components/ui/status-badge";
import { OBJECTIVE_RESULT_AT, type ObjectiveStep } from "@/lib/deals/objective";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { dealObjectiveTone } from "@/lib/ui/state-tones";

const t = dealObjective;

/**
 * « Objectif de négociation » on a deal's page, once written, for whoever
 * does not have it in « Maintenant »: its state when not validated (the
 * negotiator only ever reads the validated one), and « Modifier » for its
 * writers until the accord — the form opens in place; the new version goes
 * to the direction again (validated at once when the direction writes it).
 * `readOnly`: read to compare, in the views « Contacté » and « Négociation »
 * (it is written and changed in « À contacter », Sacha 01/12/2026).
 */
export function DealObjectiveSection({
  dealId,
  step,
  readOnly = false,
}: {
  dealId: string;
  step: ObjectiveStep;
  readOnly?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const current = step.current;
  if (!current) return null;
  return (
    <PageSection
      id="objectif"
      title={t.section}
      action={
        <div className="flex items-center gap-2">
          {current.status !== "validated" && (
            <StatusBadge tone={dealObjectiveTone[current.status]}>
              {t.badges[current.status]}
            </StatusBadge>
          )}
          {/* Not while the direction decides on it (Sacha 01/12/2026): it
              would change under its eyes. */}
          {step.canEdit &&
            !readOnly &&
            !editing &&
            current.status !== "pending" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(true)}
              >
                {t.buttons.edit}
              </Button>
            )}
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Its writer waiting: said in « Maintenant », above who acts. */}
        {!step.waits && <ResultBanner at={OBJECTIVE_RESULT_AT} />}
        {current.status === "changes_requested" && current.changesReason && (
          <ReturnCallout
            by={current.decidedBy ?? t.next.direction}
            outcome={t.changes.outcome}
            note={current.changesReason}
          />
        )}
        {editing ? (
          <DealObjectiveForm
            dealId={dealId}
            step={step}
            initial={current}
            submitLabel={
              step.director
                ? t.buttons.validate
                : current.status === "changes_requested"
                  ? t.buttons.answer
                  : t.buttons.send
            }
            onDone={() => setEditing(false)}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <DealObjectiveFacts objective={current} artist={step.artist} />
        )}
      </div>
    </PageSection>
  );
}
