"use client";

import { useTransition } from "react";

import { ComplementRequest } from "@/components/legal/forms/complement-request";
import { FicheAnswers } from "@/components/legal/tracking/fiche-answers";
import { usePublishResult } from "@/components/shell/module/result-banner";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import {
  requestLegalFormComplement,
  reviewLegalForm,
} from "@/lib/legal/forms/actions";
import { ficheMissing } from "@/lib/legal/forms/completeness";
import type { FormRow } from "@/lib/legal/forms/queries";

const fr = { legalForms };

/**
 * A fiche received, to check (JUR-06), in its card: only what is new or
 * changed, a correction with what it replaces (audit du Juridique, lot 3);
 * incomplete, it is asked again; complete, validated (its corrections
 * accepted or not), the principal on the right, last (Sacha, 17/12/2026).
 */
export function FicheCheck({
  projectId,
  row,
}: {
  projectId: string;
  row: FormRow & { submission: NonNullable<FormRow["submission"]> };
}) {
  const t = fr.legalForms.page;
  const [pending, startTransition] = useTransition();
  const publish = usePublishResult();
  const missing = ficheMissing(row.submission);
  const corrections = Object.entries(row.submission.corrections);
  // A gesture that says what follows (JUR-04, JUR-06): the step's banner.
  const validate = (accept: boolean) =>
    startTransition(async () => {
      const result = await reviewLegalForm(projectId, row.formId!, accept);
      if (!result.ok) return void toast.error(result.error);
      publish(result);
    });
  return (
    <>
      <FicheAnswers row={row} check />
      {missing.length > 0 ? (
        <ComplementRequest
          key={missing.join(",")}
          name={row.name}
          missing={missing}
          emailed={row.canEmail}
          onAsk={(note) =>
            requestLegalFormComplement(projectId, row.formId!, note)
          }
        />
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          {corrections.length > 0 && (
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => validate(false)}
            >
              {t.keepOld}
            </Button>
          )}
          <Button disabled={pending} onClick={() => validate(true)}>
            {corrections.length > 0 ? t.validateCorrections : t.validate}
          </Button>
        </div>
      )}
    </>
  );
}
