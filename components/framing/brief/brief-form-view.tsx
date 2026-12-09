"use client";

import { IconMicrophone } from "nucleo-sharp-essential";
import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { briefTokenId } from "@/components/framing/brief/brief-card";
import { BriefCards } from "@/components/framing/brief/brief-cards";
import { PageAsideHost } from "@/components/shell/page-aside";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { VoiceFieldControl } from "@/components/voice/voice-field-control";
import { readBriefNotes, sendBrief } from "@/lib/framing/actions/brief-form";
import type { BriefFieldKey, BriefModel } from "@/lib/framing/brief-form";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";

const fr = { framingBrief, framingJourney };
const t = fr.framingBrief;
const NOTES = "brief-notes";

/**
 * The Brief de cadrage for its author, as a Planche (Sacha 04/12/2026: « en
 * planche comme le marketing »): one card per fact, what is known already
 * there, a card opened in place to change it, the deadlines on the axis of
 * the days with their panel at the right; « Dicter ou coller » beside the
 * first section fills the empty lines; « Envoyer à X » sends it in one
 * gesture — never disabled: what is missing turns red with its reason, the
 * count beside the button, the focus on the first (docs/DESIGN.md § 4).
 */
export function BriefFormView({
  projectId,
  model,
  validatorName,
  resend,
  initialOpen,
}: {
  projectId: string;
  model: BriefModel;
  validatorName: string;
  // Sent back by the direction: « Renvoyer à X ».
  resend: boolean;
  // `?ligne=`: a line opened on arrival (a link from Travail, PO…).
  initialOpen: BriefFieldKey | null;
}) {
  const [openKey, setOpenKey] = useState<BriefFieldKey | null>(initialOpen);
  const [tried, setTried] = useState(false);
  const [notes, setNotes] = useState<string | null>(null);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [reading, startReading] = useTransition();
  // Nothing changed since the last version sent: a reason (PROJ-BUG-05).
  const [askReason, setAskReason] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const { pending, error, setError, run } = useWriteSubmit(
    undefined,
    fr.framingJourney.done.briefSent,
  );
  const missing = tried ? model.missing.length : 0;

  const focusFirst = (keys: BriefFieldKey[]) => {
    setTried(true);
    setOpenKey(null);
    // After the red is painted.
    requestAnimationFrame(() =>
      document.getElementById(briefTokenId(keys[0]))?.focus(),
    );
  };

  const send = () => {
    if (model.missing.length) return focusFirst(model.missing);
    if (askReason && !reason.trim()) {
      setReasonError(t.send.unchangedRequired);
      return document.getElementById("brief-unchanged")?.focus();
    }
    run(async () => {
      const result = await sendBrief(projectId, askReason ? reason : "");
      if (!result.ok && "missing" in result && result.missing?.length) {
        focusFirst(result.missing);
        return { ok: false, error: "" };
      }
      if (!result.ok && "unchanged" in result && result.unchanged) {
        setAskReason(true);
        requestAnimationFrame(() =>
          document.getElementById("brief-unchanged")?.focus(),
        );
        return { ok: false, error: "" };
      }
      return result;
    });
  };

  const fill = () =>
    startReading(async () => {
      setNotesError(null);
      if (!notes?.trim()) return setNotesError(t.notes.empty);
      const result = await readBriefNotes(projectId, notes);
      if (!result.ok) return setNotesError(result.error);
      toast.success(t.notes.filled(result.filled));
      setNotes(null);
    });

  const tool =
    notes === null ? (
      <Button size="sm" variant="outline" onClick={() => setNotes("")}>
        <IconMicrophone />
        {t.notes.open}
      </Button>
    ) : null;

  return (
    <div className="flex min-w-0 items-start gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        {notes !== null && (
          <div className="flex max-w-[42.5rem] flex-col gap-3 rounded-[var(--radius-lg)] border border-[color:var(--border-hairline)] bg-[var(--surface-soft)] p-3.5">
            <TextareaField
              id={NOTES}
              name="notes"
              label={t.notes.label}
              rows={4}
              maxLength={6000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              addon={<VoiceFieldControl fieldId={NOTES} />}
              autoFocus
            />
            <FormMessage kind="error">{notesError}</FormMessage>
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNotes(null)}
              >
                {t.notes.close}
              </Button>
              <Button
                size="sm"
                disabled={reading}
                aria-busy={reading || undefined}
                onClick={fill}
              >
                {reading ? t.notes.filling : t.notes.fill}
              </Button>
            </div>
          </div>
        )}
        <BriefCards
          model={model}
          projectId={projectId}
          editable
          showErrors={tried}
          openKey={openKey}
          onOpen={setOpenKey}
          tool={tool}
        />
        {askReason && (
          <div className="max-w-[42.5rem]">
            <TextareaField
              id="brief-unchanged"
              name="reason"
              label={t.send.unchangedLabel}
              required
              rows={2}
              maxLength={1000}
              value={reason}
              error={reasonError ?? undefined}
              onChange={(e) => {
                setReason(e.target.value);
                setReasonError(null);
              }}
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button
              disabled={pending}
              aria-busy={pending || undefined}
              onClick={() => {
                setError(null);
                send();
              }}
            >
              {pending
                ? t.send.sending
                : resend
                  ? t.send.resend(validatorName)
                  : t.send.send(validatorName)}
            </Button>
            {missing > 0 && (
              <span
                role="alert"
                className="text-body-sm text-[color:var(--error)]"
              >
                {t.send.missing(missing)}
              </span>
            )}
          </div>
        </div>
      </div>
      {/* The deadline's panel opens here, at the right of the Brief. */}
      <PageAsideHost />
    </div>
  );
}
