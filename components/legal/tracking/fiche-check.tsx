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
import { ficheAskable, ficheMissing } from "@/lib/legal/forms/completeness";
import type { FormRow } from "@/lib/legal/forms/queries";

const fr = { legalForms };

/**
 * A fiche received, to check (JUR-06), in its card: only what is new or
 * changed, a correction with what it replaces (audit du Juridique, lot 3);
 * something missing, asking it again is the principal gesture; complete,
 * validated (its corrections accepted or not), the principal on the right,
 * last (Sacha, 17/12/2026).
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
  const askable = ficheAskable(row.submission, row.submission.known);
  const blocked = missing.length > 0;
  const accepting = corrections.length > 0;
  const gestures = (
    <>
      {accepting && (
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => validate(false)}
        >
          {t.keepOld}
        </Button>
      )}
      <Button
        variant={askable.length > 0 ? "outline" : "default"}
        disabled={pending}
        onClick={() => validate(true)}
      >
        {accepting
          ? t.validateCorrections
          : askable.length > 0
            ? t.validateWithout
            : t.validate}
      </Button>
    </>
  );
  return (
    <>
      <FicheAnswers row={row} check />
      {askable.length > 0 ? (
        <ComplementRequest
          key={askable.join(",")}
          name={row.name}
          missing={askable}
          blocking={blocked}
          emailed={row.canEmail}
          onAsk={(note) =>
            requestLegalFormComplement(projectId, row.formId!, note)
          }
        >
          {!blocked && gestures}
        </ComplementRequest>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">{gestures}</div>
      )}
    </>
  );
}
