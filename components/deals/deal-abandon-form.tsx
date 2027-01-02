"use client";

import { useEffect, useState, type FormEvent } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { abandonDeal } from "@/lib/deals/actions";
import { DEAL_OUTCOMES, type DealOutcome } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import {
  abandonEmptiedTitle,
  emptiedTitleOfDeal,
  type EmptiedTitle,
} from "@/lib/projects/empty-title-actions";

const fr = { deals, dialogs, pdsMic, projectTitles };

type Errors = { outcome?: string; reason?: string };

/**
 * « ⋯ › Abandonner » of a deal (PDS MIC, Ibé 02/12/2026): how it ends, as
 * chips (Refusé, Sans réponse, Retiré du projet, Autre), the reason only
 * for « Autre » (« Pourquoi ce deal s'arrête * »). Each missing field in
 * red after a try, counted, the first focused (CLAUDE.md « Formulaires »).
 */
export function DealAbandonForm({
  dealId,
  onDone,
  onCancel = onDone,
}: {
  dealId: string;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const t = fr.pdsMic;
  const [outcome, setOutcome] = useState<DealOutcome | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const { pending, error, run } = useWriteSubmit(
    onDone,
    fr.deals.done.abandoned,
  );
  // The title this deal's end would leave empty, offered with it.
  const [emptied, setEmptied] = useState<EmptiedTitle | null>(null);
  const [drop, setDrop] = useState(true);
  useEffect(() => {
    let live = true;
    void emptiedTitleOfDeal(dealId).then((title) => {
      if (live) setEmptied(title);
    });
    return () => {
      live = false;
    };
  }, [dealId]);
  const offered =
    emptied !== null && (outcome === "refused" || outcome === "withdrawn");
  const missing = Object.values(errors).filter(Boolean).length;
  const ids = {
    outcome: `deal-${dealId}-outcome`,
    reason: `deal-${dealId}-reason`,
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(
      new FormData(event.currentTarget).get("reason") ?? "",
    ).trim();
    const next: Errors = {
      outcome: outcome ? undefined : t.errors.invalidOutcome,
      reason:
        outcome === "other" && !reason ? fr.dialogs.reasonRequired : undefined,
    };
    setErrors(next);
    if (next.outcome) {
      document
        .getElementById(ids.outcome)
        ?.querySelector<HTMLElement>("[role=radio]")
        ?.focus();
      return;
    }
    if (next.reason) {
      document.getElementById(ids.reason)?.focus();
      return;
    }
    if (!outcome) return;
    run(async () => {
      const result = await abandonDeal(
        dealId,
        outcome,
        outcome === "other" ? reason : null,
      );
      if (!result.ok || !offered || !drop) return result;
      const dropped = await abandonEmptiedTitle(emptied);
      return dropped.ok ? result : dropped;
    });
  }

  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
      <FormRows>
        <div id={ids.outcome}>
          <ChipChoice
            name="outcome"
            legend={t.outcomeLabel}
            required
            options={DEAL_OUTCOMES.map((value) => ({
              value,
              label: t.outcomes[value],
            }))}
            value={outcome}
            onChange={(value) => {
              setOutcome(value);
              setErrors((e) => ({ ...e, outcome: undefined }));
            }}
            error={errors.outcome}
          />
        </div>
        {offered && (
          <CheckboxField
            pick
            label={fr.projectTitles.guest.abandonTitle}
            checked={drop}
            onChange={setDrop}
          />
        )}
        {outcome === "other" && (
          <TextareaField
            id={ids.reason}
            name="reason"
            label={t.outcomeReason}
            required
            rows={3}
            maxLength={2000}
            error={errors.reason}
          />
        )}
      </FormRows>
      {missing > 0 && (
        <FormMessage kind="error">
          {fr.deals.create.missingCount(missing)}
        </FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={fr.deals.page.abandonSubmit}
        onCancel={onCancel}
      />
    </form>
  );
}
