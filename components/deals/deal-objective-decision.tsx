"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import { ReasonForm } from "@/components/ui/reason-form";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { decideDealObjective } from "@/lib/deals/objective-actions";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";

const t = dealObjective;

/**
 * The direction's decision on the objective to validate (VISION-UX rule 6):
 * « Valider l'objectif », or « Demander une modification » with its reason
 * (a modal), which goes back signed to the head of its writer's form.
 */
export function DealObjectiveDecision({ dealId }: { dealId: string }) {
  const validate = useWriteSubmit(undefined, t.done.validated);
  return (
    <div className="flex flex-col gap-2">
      {validate.error && (
        <FormMessage kind="error">{validate.error}</FormMessage>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={validate.pending}
          aria-busy={validate.pending || undefined}
          onClick={() => validate.run(() => decideDealObjective(dealId, true))}
        >
          {t.buttons.validate}
        </Button>
        <DialogButton
          compact
          label={t.buttons.changes}
          size="default"
          title={t.changes.title}
        >
          {(close) => (
            <ReasonForm
              label={t.changes.reason}
              submitLabel={t.buttons.changes}
              doneMessage={t.done.changes}
              run={(reason) => decideDealObjective(dealId, false, reason)}
              onDone={close}
            />
          )}
        </DialogButton>
      </div>
    </div>
  );
}
