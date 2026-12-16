"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";

import {
  ProcessingSteps,
  type StepState,
} from "@/components/ui/processing-steps";
import { useCanEditProject } from "@/components/projects/edit-access";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/auth/redirects";
import type { ActionResult, CallStatus } from "@/lib/calls/constants";
import { calls } from "@/lib/i18n/fr/calls";
import { conceptionCall } from "@/lib/i18n/fr/conception-call";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import { strategyEntry } from "@/lib/i18n/fr/strategy-entry";

const fr = { calls, strategyEntry, conceptionCall, productionPreprod };

type ErrorKey = keyof typeof fr.calls.errors;
type Phase = "transcribing" | "extracting";
type StepResult = ActionResult & {
  briefFilled?: boolean;
  strategyFilled?: boolean;
  designFilled?: boolean;
  productionDeliverableId?: string;
  dealId?: string;
  dealProposals?: number;
};

// A job started elsewhere (another tab, a reload): check back on it.
const POLL_MS = 5000;

async function post(callId: string, step: "transcribe" | "extract") {
  try {
    const response = await fetch(`/api/calls/${callId}/${step}`, {
      method: "POST",
    });
    return (await response.json()) as StepResult;
  } catch {
    return { ok: false, error: "network" } as const;
  }
}

const errorText = (code: string | null) =>
  code ? (fr.calls.errors[code as ErrorKey] ?? fr.calls.errors.unknown) : null;

/**
 * Starts by itself once the recording is in: transcription, report, then the
 * Brief is pre-filled and the user lands on the framing. Both steps persist
 * their status server-side, so a reload picks up where the call stands. An
 * internal meeting (`projectId` null) has no Brief: it stops at the report.
 */
export function CallProcessing({
  projectId,
  callId,
  status,
  errorCode,
  hasTranscript,
  fromMeet = false,
  ownerName = null,
  fallback,
}: {
  projectId: string | null;
  callId: string;
  status: CallStatus;
  errorCode: string | null;
  hasTranscript: boolean;
  // Taken from the call's Meet: no recording, the transcript came first.
  fromMeet?: boolean;
  // The project's owner, the only one who relaunches a failed processing.
  ownerName?: string | null;
  // The module's way on when processing keeps failing, beside « Réessayer »
  // (the Cadrage's « Continuer sans le compte rendu », 02/12/2026): a failed
  // report never holds the module back, the transcript stays in Notes.
  fallback?: React.ReactNode;
}) {
  const t = fr.calls.process;
  const router = useRouter();
  const canEdit = useCanEditProject();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const runningElsewhere =
    phase === null && (status === "transcribing" || status === "extracting");
  const failed = phase === null && (error !== null || status === "failed");
  // Nothing said: not an error, nothing to retry.
  const silent = failed && (error ?? errorCode) === "transcript_empty";

  async function run() {
    setError(null);
    if (!hasTranscript) {
      setPhase("transcribing");
      const transcribed = await post(callId, "transcribe");
      if (!transcribed.ok) {
        setPhase(null);
        router.refresh();
        return setError(transcribed.error);
      }
    }
    setPhase("extracting");
    const extracted = await post(callId, "extract");
    if (!extracted.ok) {
      setPhase(null);
      router.refresh();
      return setError(extracted.error);
    }
    if (extracted.dealId && extracted.dealProposals) {
      // A deal's call (BIZ 6): PO's proposals wait on the deal's page.
      toast.success(t.dealProposals(extracted.dealProposals));
      router.push(`${routes.deal(extracted.dealId)}#termes`);
    } else if (extracted.productionDeliverableId && projectId) {
      toast.success(fr.productionPreprod.call.afterCall);
      router.push(
        routes.projectProductionStep(
          projectId,
          extracted.productionDeliverableId,
          "call",
        ),
      );
    } else if (extracted.designFilled && projectId) {
      toast.success(fr.conceptionCall.afterCall);
      router.push(routes.projectDesignWork(projectId));
    } else if (extracted.strategyFilled && projectId) {
      toast.success(fr.strategyEntry.afterCall);
      router.push(routes.projectStrategy(projectId));
    } else if (extracted.briefFilled && projectId) {
      toast.success(t.briefFilled);
      router.push(routes.projectFramingReview(projectId));
    } else {
      toast.success(t.done);
      router.refresh();
    }
  }

  // Nothing to click: the recording has just been sent, go on.
  useEffect(() => {
    const waiting = status === "uploaded" || status === "transcribed";
    if (!canEdit || started.current || !waiting) return;
    started.current = true;
    void run();
    // Runs once per mount; run() reads the props of that render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!runningElsewhere) return;
    // A hidden tab does not read the whole page again every few seconds.
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [runningElsewhere, router]);

  const transcribing =
    phase === "transcribing" || (runningElsewhere && status === "transcribing");
  const extracting =
    phase === "extracting" || (runningElsewhere && status === "extracting");
  const transcribed = hasTranscript || phase === "extracting";
  const state = (done: boolean, active: boolean): StepState =>
    done ? "done" : active ? "active" : "waiting";

  return (
    <div className="grid gap-4">
      <ProcessingSteps
        label={t.title}
        doneLabel={t.stepDone}
        steps={[
          ...(fromMeet
            ? [{ key: "meet", label: t.steps.meet, state: "done" as const }]
            : [
                { key: "audio", label: t.steps.audio, state: "done" as const },
                {
                  key: "transcript",
                  label: t.steps.transcript,
                  state: state(transcribed, transcribing),
                },
              ]),
          {
            key: "report",
            label: t.steps.report,
            state: state(false, extracting),
          },
          ...(projectId
            ? [
                {
                  key: "brief",
                  label: t.steps.brief,
                  state: "waiting" as const,
                },
              ]
            : []),
        ]}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {failed ? null : projectId ? t.hint : t.meetingHint}
      </p>
      {failed && (
        <div className="grid gap-3">
          {silent ? (
            <p className="text-sm text-muted-foreground">{t.silent}</p>
          ) : (
            <p role="alert" className="text-sm text-error">
              {errorText(error ?? errorCode)}
            </p>
          )}
          {canEdit ? (
            <div className="flex flex-wrap gap-2">
              {!silent && <Button onClick={() => void run()}>{t.retry}</Button>}
              {fallback}
            </div>
          ) : ownerName ? (
            <p className="text-sm text-muted-foreground">
              {t.retryBy(ownerName)}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
