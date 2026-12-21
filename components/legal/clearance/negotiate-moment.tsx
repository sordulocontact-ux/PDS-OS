"use client";

import { RefusalDecision } from "@/components/legal/clearance/refusal-decision";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "@/components/ui/toast";

import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import { ReasonForm } from "@/components/ui/reason-form";
import { StepWaiting } from "@/components/shell/journey/step-waiting";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legalClearance } from "@/lib/i18n/fr/legal-clearance";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { advanceClearance } from "@/lib/legal/clearance/actions";
import {
  counterClearanceTerms,
  recordClearanceRefusal,
  submitClearanceReply,
  validateClearanceTerms,
} from "@/lib/legal/clearance/flow-actions";
import {
  readClearanceMessage,
  type MessageProposal,
} from "@/lib/legal/clearance/interpret";
import type { Clearance } from "@/lib/legal/clearance/types";

import {
  centsOf,
  eurosOf,
  firstBadAmount,
  TermsLinesEditor,
  TermsSummary,
  type TermsLine,
} from "@/components/legal/clearance/terms-lines";
import { useLegalAction } from "@/components/legal/use-legal-action";
import { formatInstant } from "@/lib/utils/instant";

const fr = { legalClearance, legalDemarches };

// What PO read, line by line (one per right), as the person may correct it;
// `byHand`: PO could not read it, the person writes the conditions from their
// reply (never an impasse, PRINCIPES 2).
type Reading = { refusal: boolean; lines: TermsLine[]; byHand?: boolean };

const EMPTY_LINE: TermsLine = {
  right: null,
  amount: "",
  share: "",
  credits: "",
  territory: "",
  duration: "",
};

function readingOf(proposal: MessageProposal): Reading {
  const lines = proposal.terms.map((t) => ({
    right: t.right,
    amount: eurosOf(t.amountCents),
    share: t.share ?? "",
    credits: t.credits ?? "",
    territory: t.territory ?? "",
    duration: t.duration ?? "",
  }));
  return {
    refusal: proposal.event === "refusal",
    lines: lines.length ? lines : [EMPTY_LINE],
  };
}

/** « Négocier »: their answer pasted, read by PO, corrected, sent to the
 * direction; the direction validates (which prepares the contract) or asks
 * for a counter-proposal; a refusal is said here. */
export function NegotiateMoment({
  projectId,
  clearance,
  canValidate,
  directionName,
}: {
  projectId: string;
  clearance: Clearance;
  canValidate: boolean;
  // Who validates (« En attente de Claire Morel »), else « La direction ».
  directionName?: string;
}) {
  const t = fr.legalClearance.flow;
  const { pending, run } = useLegalAction({ refresh: true });
  // A reply filed from PO's mailbox, newest of the journal: put in « Leur
  // réponse », its source said under it, and read by PO at once.
  const latest = clearance.exchanges[0];
  const received =
    latest?.kind === "email" && latest.direction === "in" && latest.from
      ? latest
      : null;
  const [reply, setReply] = useState(received?.body ?? "");
  const receivedId =
    received && reply.trim() === received.body.trim() ? received.id : undefined;
  const [reading, setReading] = useState<Reading | null>(null);
  const [tried, setTried] = useState(false);
  // Lines whose amount is not one, at the last « Envoyer à la direction ».
  const [badAmounts, setBadAmounts] = useState<ReadonlySet<number>>(new Set());
  const [reads, startReading] = useTransition();

  const proposed = clearance.terms.filter((x) => x.status === "proposed");
  const countered = clearance.terms.some((x) => x.status === "rejected");
  const lastIn = clearance.exchanges.find((e) => e.direction === "in");
  // The direction's proposal, newest first.
  const counterNote = clearance.exchanges.find(
    (e) => e.kind === "note" && e.direction === "internal",
  );

  // A reply received by e-mail is read by PO as soon as the step opens
  // (Sacha, 09/11/2026), once: its reading is kept with it, so the next
  // opening gets it back without a new call. Never on a refusal or while the
  // direction decides.
  const autoRead = useRef(false);
  const toRead =
    received &&
    proposed.length === 0 &&
    clearance.status !== "refused" &&
    clearance.status !== "action_required"
      ? received
      : null;
  useEffect(() => {
    if (!toRead || autoRead.current) return;
    autoRead.current = true;
    startReading(async () => {
      const result = await readClearanceMessage(
        projectId,
        clearance.id,
        toRead.body.trim(),
        toRead.id,
      );
      if (!result.ok) return void toast.error(result.error);
      setReading(readingOf(result.proposal));
    });
  }, [toRead, projectId, clearance.id]);

  if (clearance.status === "refused" || clearance.status === "action_required")
    return (
      <>
        <ToneCallout tone="danger">
          <span className="font-medium">{t.refused}</span> — {t.refusedBody}
        </ToneCallout>
        {lastIn && (
          <blockquote className="border-l-2 pl-3 text-sm break-words text-muted-foreground">
            « {lastIn.body} »
          </blockquote>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={pending}
            onClick={() =>
              run(() =>
                advanceClearance({
                  projectId,
                  clearanceId: clearance.id,
                  status: clearance.next ?? "contacted",
                  note: "",
                }),
              )
            }
          >
            {t.resume}
          </Button>
        </div>
        <RefusalDecision projectId={projectId} clearanceId={clearance.id} />
      </>
    );

  // Conditions proposed: the direction's decision, on every line at once.
  if (proposed.length > 0) {
    const termsIds = proposed.map((x) => x.id);
    const box = (
      <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
        <span className="text-sm text-muted-foreground">{t.termsRead}</span>
        <TermsSummary terms={proposed} />
        {lastIn && (
          <blockquote className="border-l-2 pl-3 text-sm break-words text-muted-foreground">
            « {lastIn.body} »
          </blockquote>
        )}
      </div>
    );
    // Waiting for the direction: said first, with who (`StepWaiting`, as
    // the Confirmation, the Master and the Marketing's review).
    if (!canValidate)
      return (
        <>
          <StepWaiting
            who={directionName || fr.legalDemarches.direction}
            todo={t.atDirection}
          />
          {box}
        </>
      );
    return (
      <>
        {box}
        <ToneCallout tone="info">{t.validateNote}</ToneCallout>
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={pending}
            onClick={() =>
              run(() =>
                validateClearanceTerms({
                  projectId,
                  clearanceId: clearance.id,
                  termsIds,
                }),
              )
            }
          >
            {t.validate}
          </Button>
          {/* What the direction proposes is asked after the click, in its
              window (proto validé le 07/12/2026), never a field at rest. */}
          <DialogButton
            compact
            label={t.counter}
            title={t.counter}
            size="default"
            variant="outline"
          >
            {(close) => (
              <ReasonForm
                label={t.counterWhat}
                submitLabel={t.counterSend}
                doneMessage={t.counterDone}
                run={(proposal) =>
                  counterClearanceTerms({
                    projectId,
                    clearanceId: clearance.id,
                    termsIds,
                    proposal,
                  })
                }
                onDone={close}
              />
            )}
          </DialogButton>
        </div>
      </>
    );
  }

  const read = () => {
    if (!reply.trim()) {
      setTried(true);
      return;
    }
    startReading(async () => {
      const result = await readClearanceMessage(
        projectId,
        clearance.id,
        reply.trim(),
        receivedId,
      );
      if (!result.ok) {
        toast.error(result.error);
        return setReading({
          refusal: false,
          lines: [EMPTY_LINE],
          byHand: true,
        });
      }
      setReading(readingOf(result.proposal));
    });
  };

  return (
    <>
      {countered && (
        <ToneCallout tone="neutral">
          {counterNote
            ? t.counteredWith(counterNote.by, counterNote.body)
            : t.countered}
        </ToneCallout>
      )}
      {reading === null ? (
        <>
          <TextareaField
            name={`reply-${clearance.id}`}
            label={t.replyLabel}
            aria-required
            placeholder={t.replyPlaceholder}
            rows={4}
            maxLength={8000}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            error={tried && !reply.trim() ? t.replyMissing : undefined}
            hint={
              receivedId && received?.from
                ? t.replyReceived(received.from, formatInstant(received.at))
                : undefined
            }
          />
          <Button
            variant="outline"
            className="self-start"
            disabled={reads}
            aria-busy={reads || undefined}
            onClick={read}
          >
            {reads ? t.reading : t.read}
          </Button>
        </>
      ) : reading.refusal ? (
        <>
          <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
            <span className="text-sm text-muted-foreground">
              {t.understood}
            </span>
            <span className="font-medium">{t.refusal}</span>
            <blockquote className="border-l-2 pl-3 text-sm break-words text-muted-foreground">
              « {reply} »
            </blockquote>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => setReading(null)}>
              {t.notThat}
            </Button>
            <Button
              disabled={pending}
              onClick={() =>
                run(() =>
                  recordClearanceRefusal({
                    projectId,
                    clearanceId: clearance.id,
                    body: reply,
                    receivedId,
                  }),
                )
              }
            >
              {t.recordRefusal}
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <span className="text-sm text-muted-foreground">
              {reading.byHand ? t.byHand : t.understood}
            </span>
            <TermsLinesEditor
              clearanceId={clearance.id}
              lines={reading.lines}
              badAmounts={badAmounts}
              onChange={(lines) => {
                setBadAmounts(new Set());
                setReading({ ...reading, lines });
              }}
            />
            <blockquote className="border-l-2 pl-3 text-sm break-words text-muted-foreground">
              « {reply} »
            </blockquote>
            {!reading.byHand && (
              <span className="text-sm text-muted-foreground">
                {t.verbatim}
              </span>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => setReading(null)}>
              {t.notThat}
            </Button>
            <Button
              disabled={pending}
              onClick={() => {
                const bad = reading.lines.flatMap((line, i) =>
                  centsOf(line.amount) === undefined ? [i] : [],
                );
                if (bad.length > 0) {
                  setBadAmounts(new Set(bad));
                  firstBadAmount(clearance.id, reading.lines);
                  return;
                }
                run(() =>
                  submitClearanceReply({
                    projectId,
                    clearanceId: clearance.id,
                    body: reply,
                    receivedId,
                    terms: reading.lines.map((line) => ({
                      right: line.right,
                      amountCents: centsOf(line.amount) ?? null,
                      share: line.share,
                      credits: line.credits,
                      territory: line.territory,
                      duration: line.duration,
                    })),
                  }),
                );
              }}
            >
              {t.toDirection}
            </Button>
          </div>
        </>
      )}
    </>
  );
}
