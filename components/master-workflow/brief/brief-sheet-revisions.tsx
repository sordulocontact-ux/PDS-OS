"use client";

import { useOptimistic } from "react";

import { SettingsRow } from "@/components/settings/settings-row";
import { FieldError } from "@/components/auth/form-message";
import { NumberStepper } from "@/components/ui/number-stepper";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";

import type { BriefFactsProps } from "./brief-facts";

const fr = { masterBrief };

const t = fr.masterBrief;

const FIELD = "brief-field-revisions";

/**
 * « Allers-retours inclus » (0 to 20): a stepper in sight — « − », the
 * number, « + » —, empty it says « À fixer ». Pre-filled with the engineer's
 * usual conditions of the Réseau (the source said under the label while the
 * number is theirs).
 */
export function BriefSheetRevisions({ facts }: { facts: BriefFactsProps }) {
  const { brief, canEdit, projectId, usualRevisions: usual } = facts;
  const [shown, setShown] = useOptimistic(brief.revisions);
  const { error, run } = useWriteSubmit(undefined, t.changed);
  const fromUsual = shown !== null && usual !== null && shown === usual.value;
  return (
    <SettingsRow
      label={t.cards.revisions}
      htmlFor={FIELD}
      description={
        fromUsual
          ? t.sources.usualRevisions(usual.project)
          : t.rows.revisionsHelp
      }
    >
      <div className="flex flex-col items-end gap-1.5">
        <NumberStepper
          id={FIELD}
          value={shown}
          min={0}
          max={20}
          startAt={usual?.value ?? 1}
          clearable
          format={t.revisions}
          emptyLabel={t.toSet}
          label={t.cards.revisions}
          lessLabel={t.rows.revisionsLess}
          moreLabel={t.rows.revisionsMore}
          readOnly={!canEdit}
          onChange={(n) =>
            run(async () => {
              setShown(n);
              return saveBriefFact(projectId, { revisions: n });
            })
          }
        />
        <FieldError id={`${FIELD}-error`}>{error ?? undefined}</FieldError>
      </div>
    </SettingsRow>
  );
}
