"use client";

import { useState } from "react";

import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { TalkEnd } from "@/components/ui/talk/talk-end";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { sendBrief } from "@/lib/framing/actions/brief-form";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";

const fr = { framingBrief, framingJourney, talkWords };
const REASON = "brief-unchanged";

/**
 * The end of the Brief de cadrage in conversation: « Envoyer à … » (full,
 * the focus on it) and « Modifier » (outline). The server checks again:
 * a line still missing reopens its question (the page comes back without
 * the end); nothing changed since the version sent asks why, in a field
 * above the buttons (PROJ-BUG-05); no validator or several said above.
 */
export function BriefTalkSend({
  projectId,
  validatorName,
  resend,
  onModify,
}: {
  projectId: string;
  validatorName: string;
  resend: boolean;
  onModify: () => void;
}) {
  const t = fr.framingBrief.send;
  const [askReason, setAskReason] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(
    undefined,
    fr.framingJourney.done.briefSent,
  );

  const send = () => {
    if (askReason && !reason.trim()) {
      setReasonError(fr.talkWords.end.unchangedRequired);
      return document.getElementById(REASON)?.focus();
    }
    run(async () => {
      const result = await sendBrief(projectId, askReason ? reason : "");
      if (!result.ok && "unchanged" in result && result.unchanged) {
        setAskReason(true);
        requestAnimationFrame(() => document.getElementById(REASON)?.focus());
        return { ok: false, error: "" };
      }
      // Sent: the toast says it; what follows (« En attente de … ») is
      // already the step's own line, never a second banner.
      return result.ok ? { ok: true } : result;
    });
  };

  return (
    <TalkEnd
      error={error || null}
      extra={
        askReason && (
          <TextareaField
            id={REASON}
            name="reason"
            label={fr.talkWords.end.unchangedLabel}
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
        )
      }
    >
      <Button
        aria-busy={pending || undefined}
        onClick={() => !pending && send()}
      >
        {pending
          ? t.sending
          : resend
            ? t.resend(validatorName)
            : t.send(validatorName)}
      </Button>
      <Button variant="outline" onClick={onModify}>
        {fr.talkWords.end.modify}
      </Button>
    </TalkEnd>
  );
}
