"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { decideBrief } from "@/lib/framing/actions/brief-form";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";

const fr = { framingBrief, framingJourney };
const t = fr.framingBrief.decide;

/**
 * The direction's decision, at the bottom of the Brief it has just read
 * (Sacha 04/12/2026, on the Brief de sortie: the gestures under the
 * document, not above it): « Valider le Brief », or « Demander une
 * modification » with what to change — said in red if left empty, never a
 * disabled button.
 */
export function BriefDecide({
  projectId,
  validationId,
}: {
  projectId: string;
  validationId: string;
}) {
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(
    undefined,
    fr.framingJourney.done.briefValidated,
  );

  if (asking)
    return (
      <div className="flex max-w-[42.5rem] flex-col gap-3">
        <TextareaField
          id="brief-change"
          name="reason"
          label={t.reasonLabel}
          required
          rows={3}
          maxLength={2000}
          autoFocus
          value={reason}
          error={reasonError ?? undefined}
          onChange={(e) => {
            setReason(e.target.value);
            setReasonError(null);
          }}
        />
        <FormMessage kind="error">{error}</FormMessage>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setAsking(false)}>
            {t.cancel}
          </Button>
          <Button
            disabled={pending}
            aria-busy={pending || undefined}
            onClick={() => {
              if (!reason.trim()) {
                setReasonError(t.reasonRequired);
                return document.getElementById("brief-change")?.focus();
              }
              run(
                () => decideBrief(projectId, validationId, false, reason),
                fr.framingJourney.done.changesRequested,
              );
            }}
          >
            {pending ? t.sending : t.sendChange}
          </Button>
        </div>
      </div>
    );

  return (
    <div className="flex flex-col gap-2">
      <FormMessage kind="error">{error}</FormMessage>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={() => setAsking(true)}>
          {t.change}
        </Button>
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => run(() => decideBrief(projectId, validationId, true))}
        >
          {pending ? t.validating : t.validate}
        </Button>
      </div>
    </div>
  );
}
