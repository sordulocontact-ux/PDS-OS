"use client";

import { IconMicrophone, IconXmark } from "nucleo-sharp-essential";
import { useCallback, useEffect, useRef, useState } from "react";

import { FloatingCard } from "@/components/desktop/floating-card";
import { RecordingPill } from "@/components/desktop/recording-pill";
import { Button } from "@/components/ui/button";
import { ChoiceCards } from "@/components/ui/choice-cards";
import {
  desktopCalls,
  startDesktopMeeting,
  type DesktopCall,
} from "@/lib/desktop/actions";
import {
  DESKTOP_EVENTS,
  inDesktopApp,
  invoke,
  listen,
  type CallDetected,
} from "@/lib/desktop/bridge";
import { desktop } from "@/lib/i18n/fr/desktop";

const fr = { desktop };

const NEW = "new";

type Phase =
  | { name: "idle" }
  | {
      name: "offer";
      // Seen by the app (a call app took the microphone), or asked from the menu bar.
      detected: boolean;
      service: string | null;
      calls: DesktopCall[] | null;
    }
  | {
      name: "recording";
      call: DesktopCall;
      // Seen by the app (« Google Meet »…): its mark leads the pill.
      service: string | null;
      callEnded: boolean;
      // Created by the card (« Nouvelle réunion »): its slot ends when sent.
      created: boolean;
    };

/**
 * The Mac app's meeting card (as Notion's): when a call app takes the
 * microphone, it offers to record, attached to the call of mine happening now
 * or to a new meeting; then it stays as a small recording card until sent.
 */
export function DesktopRecorder({
  organizationId,
}: {
  organizationId: string;
}) {
  const t = fr.desktop.recorder;
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const [choice, setChoice] = useState<string>(NEW);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // My calls to attach to, loaded when the page loads (hidden, at the app's
  // start) and again at each offer: « Enregistrer » never waits for them
  // (Sacha 03/12/2026, it stayed disabled for long).
  const known = useRef<DesktopCall[] | null>(null);
  const loading = useRef<Promise<DesktopCall[]> | null>(null);
  // The person chose in the list: a fresh list does not undo it.
  const picked = useRef(false);

  const loadCalls = useCallback(() => {
    const load = desktopCalls()
      .then((result) => (result.ok ? result.calls : []))
      .catch(() => [] as DesktopCall[])
      .then((calls) => {
        known.current = calls;
        if (!picked.current) setChoice(calls[0]?.id ?? NEW);
        setPhase((p) => (p.name === "offer" ? { ...p, calls } : p));
        return calls;
      });
    loading.current = load;
    return load;
  }, []);

  useEffect(() => {
    // Opened in a browser, outside the Mac app: nothing to listen to.
    if (!inDesktopApp()) return;
    void loadCalls();
    const offer = (detected: boolean, service: string | null) => {
      setError(null);
      picked.current = false;
      setChoice(known.current?.[0]?.id ?? NEW);
      setPhase((p) =>
        p.name === "recording"
          ? p
          : { name: "offer", detected, service, calls: known.current },
      );
      void loadCalls();
    };
    const offDetected = listen<CallDetected>(
      DESKTOP_EVENTS.callDetected,
      ({ service }) => offer(true, service),
    );
    const offRequested = listen(DESKTOP_EVENTS.recordRequested, () =>
      offer(false, null),
    );
    const offEnded = listen(DESKTOP_EVENTS.callEnded, () =>
      setPhase((p) => (p.name === "recording" ? { ...p, callEnded: true } : p)),
    );
    return () => {
      offDetected();
      offRequested();
      offEnded();
    };
  }, [loadCalls]);

  const hide = useCallback(() => {
    setPhase({ name: "idle" });
    void invoke("recorder_hide").catch(() => {});
  }, []);

  async function record() {
    setStarting(true);
    setError(null);
    // The capture starts at the click: nothing said while the meeting is
    // attached is lost (the pill reads the file from its start).
    const capture = invoke("recording_start").catch(() => {});
    const calls = known.current ?? (await loading.current) ?? [];
    let call = calls.find((c) => c.id === choice) ?? null;
    const created = !call;
    if (!call) {
      const created = await startDesktopMeeting().catch(() => null);
      if (!created?.ok) {
        setStarting(false);
        void capture.then(() => invoke("recording_stop").catch(() => {}));
        return setError(
          created?.error === "unauthorized"
            ? t.errors.unauthorized
            : t.errors.start,
        );
      }
      call = created.call;
    }
    setStarting(false);
    const service = phase.name === "offer" ? phase.service : null;
    setPhase({ name: "recording", call, service, callEnded: false, created });
  }

  if (phase.name === "idle") return null;

  return (
    <FloatingCard
      window="recorder"
      variant={phase.name === "recording" ? "recording" : "card"}
    >
      {phase.name === "recording" ? (
        <RecordingPill
          call={phase.call}
          service={phase.service}
          created={phase.created}
          organizationId={organizationId}
          callEnded={phase.callEnded}
          onKeepRecording={() =>
            setPhase((p) =>
              p.name === "recording" ? { ...p, callEnded: false } : p,
            )
          }
          onDone={hide}
        />
      ) : (
        <>
          <div className="flex items-start gap-3">
            <span className="pointer-events-none grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-sunken)]">
              <IconMicrophone className="size-4" aria-hidden />
            </span>
            {/* Lets the click through: the card drags (FloatingCard). */}
            <div className="pointer-events-none min-w-0 flex-1">
              <p className="text-sm font-medium">
                {phase.detected ? t.detected : t.manual}
              </p>
              {phase.service && (
                <p className="text-xs text-[color:var(--text-secondary)]">
                  {phase.service}
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t.close}
              onClick={() => {
                hide();
                void invoke("recorder_dismiss").catch(() => {});
              }}
            >
              <IconXmark aria-hidden />
            </Button>
          </div>
          {phase.calls && phase.calls.length > 0 && (
            <ChoiceCards
              name="desktop-call"
              legend={t.callLabel}
              hideLegend
              variant="list"
              value={choice}
              onChange={(value) => {
                picked.current = true;
                setChoice(value);
              }}
              choices={[
                ...phase.calls.map((call) => ({
                  value: call.id,
                  label: call.title,
                  detail: call.projectTitle ?? undefined,
                })),
                { value: NEW, label: t.newMeeting },
              ]}
            />
          )}
          {error && (
            <p role="alert" className="text-sm">
              {error}
            </p>
          )}
          <Button
            className="w-full"
            disabled={starting}
            onClick={() => void record()}
          >
            {t.record}
          </Button>
        </>
      )}
    </FloatingCard>
  );
}
