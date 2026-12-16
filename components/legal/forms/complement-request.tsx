"use client";

import { DialogButton } from "@/components/ui/dialog-button";
import { ReasonForm } from "@/components/ui/reason-form";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { missingLabels } from "@/lib/legal/forms/state";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legalForms };

const t = fr.legalForms.page;

/**
 * A received fiche that misses what the contract needs (JUR-06): what is
 * missing, then « Redemander ce qui manque », whose message to the person
 * (pre-filled, editable) is asked in its modal after the click, never a
 * field at rest (proto du Juridique validé le 07/12/2026); their private
 * link then shows only those fields. It is never validated as it is.
 */
export function ComplementRequest({
  name,
  missing,
  onAsk,
  emailed = false,
}: {
  name: string;
  missing: string[];
  onAsk: (note: string) => Promise<WriteResult>;
  // PDS OS e-mails the message itself.
  emailed?: boolean;
}) {
  const labels = missingLabels(missing);
  return (
    <div className="flex flex-col items-start gap-3">
      <ToneCallout tone="warning">{t.receivedIncomplete(labels)}</ToneCallout>
      <DialogButton
        compact
        label={t.ask}
        title={t.ask}
        variant="default"
        size="default"
      >
        {(close) => (
          <ReasonForm
            label={t.askMessage}
            submitLabel={t.askSend}
            doneMessage={t.complementAsked}
            defaultValue={t.askMessageDefault(
              name.split(" ")[0] ?? name,
              labels,
            )}
            hint={emailed ? t.askHintEmailed : t.askHint}
            run={onAsk}
            onDone={close}
          />
        )}
      </DialogButton>
    </div>
  );
}
