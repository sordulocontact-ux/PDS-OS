"use client";

import { useEffect } from "react";

import { PillQuestion } from "@/components/desktop/pill-question";
import { useDesktopRecording } from "@/components/desktop/use-desktop-recording";
import { useSilence } from "@/components/desktop/use-silence";
import { RecordingControls } from "@/components/desktop/recording-controls";
import { usePlacement } from "@/components/desktop/use-placement";
import { CallServiceMark } from "@/components/icons/call-service-mark";
import { AudioMeter } from "@/components/ui/audio-meter";
import { Button } from "@/components/ui/button";
import { invoke } from "@/lib/desktop/bridge";
import type { DesktopCall } from "@/lib/desktop/actions";
import { desktop } from "@/lib/i18n/fr/desktop";
import { cn } from "@/lib/utils";

const fr = { desktop };

// « Envoyé » stays this long, then the pill goes.
const SENT_MS = 4000;

/**
 * The pill while a call is recorded by the Mac app (as Notion's, Sacha
 * 03/12/2026): the app's mark, the sound of the meeting as dots, Pause and the
 * red Arrêter. It is dragged anywhere and glides to the nearest corner or
 * middle of an edge (FloatingCard). It asks whether to stop when the call app
 * lets the microphone go, or after a long silence (« Toujours là ? »). Once
 * sent, the call's page opens in PDS OS, where its processing starts
 * (CallProcessing), as after the browser recorder.
 */
export function RecordingPill({
  call,
  service,
  created,
  organizationId,
  callEnded,
  onKeepRecording,
  onDone,
}: {
  call: DesktopCall;
  // The service the call runs on (« Google Meet », « Discord »…): its mark
  // leads the pill; none (asked from the menu bar): PDS OS's.
  service: string | null;
  // A meeting the card created: its slot ends when the recording is sent.
  created: boolean;
  organizationId: string;
  // The call app let the microphone go: « L'appel semble terminé ».
  callEnded: boolean;
  onKeepRecording: () => void;
  onDone: () => void;
}) {
  const t = fr.desktop.recorder;
  // Destructured: the meter's ref must not travel with the values read in render.
  const { phase, error, paused, meterRef, stop, togglePause } =
    useDesktopRecording({ callId: call.id, organizationId, created });
  const { side } = usePlacement();
  const silence = useSilence(phase === "recording" && !paused && !callEnded);

  useEffect(() => {
    if (phase !== "sent") return;
    // The call's page, on its transcript: it unfolds when the processing ends.
    void invoke("open_in_app", { path: `${call.href}#transcript` }).catch(
      () => {},
    );
    const timer = setTimeout(onDone, SENT_MS);
    return () => clearTimeout(timer);
  }, [phase, call.href, onDone]);

  const busy =
    phase === "saving" ? t.saving : phase === "sending" ? t.sending : null;
  const subject = call.projectTitle
    ? `${call.title} · ${call.projectTitle}`
    : call.title;

  // The service's mark alone, white on the pill: no tile of its own.
  const mark = (
    <span title={subject} className="pointer-events-none shrink-0">
      <CallServiceMark service={service} />
    </span>
  );

  if (phase === "sent" || phase === "failed")
    return (
      <>
        <div className="flex min-h-8 items-center gap-3 px-3.5">
          {mark}
          <p
            role={phase === "failed" ? "alert" : "status"}
            className="pointer-events-none"
          >
            {phase === "sent" ? t.sent : t.errors[error ?? "send"]}
          </p>
        </div>
        {phase === "failed" && (
          <div className="flex gap-2 px-3.5 pb-3">
            {error === "send" && (
              <Button
                size="sm"
                variant="floating-primary"
                onClick={() => void stop()}
              >
                {t.retry}
              </Button>
            )}
            <Button size="sm" variant="floating" onClick={onDone}>
              {t.close}
            </Button>
          </div>
        )}
      </>
    );

  const question = busy
    ? null
    : callEnded
      ? { title: t.ended, stay: t.keepRecording, onStay: onKeepRecording }
      : silence.silent
        ? {
            title: t.silence.title,
            detail: t.silence.detail,
            stay: t.silence.stay,
            onStay: silence.dismiss,
          }
        : null;

  // On a side of the screen, a column: the mark, the sound, Pause, Arrêter
  // (as Sordulo OS). A question or a word to read stays on a line.
  const column = side && !question && !busy;

  return (
    <>
      <div
        className={cn(
          "flex items-center gap-3",
          column ? "flex-col pt-3" : "min-h-8 pl-3.5",
        )}
      >
        {mark}
        <AudioMeter
          // Paused: the dots come back to rest and stay, still there.
          key={paused ? "paused" : "live"}
          ref={meterRef}
          label={t.level}
          size="xs"
          className={cn(
            "pointer-events-none [--meter-fill-over:var(--text-on-dark-secondary)]",
            column ? "w-8" : "w-20",
          )}
        />
        <span role="status" className="sr-only">
          {paused ? t.paused : t.recording}
        </span>
        {busy ? (
          <span className="pointer-events-none flex h-8 items-center pr-3 text-[color:var(--text-on-dark-secondary)]">
            {busy}
          </span>
        ) : (
          !question && (
            <RecordingControls
              paused={paused}
              canPause={phase === "recording" || phase === "starting"}
              canStop={phase === "recording"}
              column={column}
              onPause={() => void togglePause()}
              onStop={() => void stop()}
            />
          )
        )}
      </div>
      {question && (
        <PillQuestion
          title={question.title}
          detail={"detail" in question ? question.detail : undefined}
          stopLabel={t.stopAndSend}
          onStop={() => void stop()}
          stayLabel={question.stay}
          onStay={question.onStay}
        />
      )}
    </>
  );
}
