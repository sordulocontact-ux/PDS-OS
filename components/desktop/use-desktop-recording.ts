"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { RecorderFormat } from "@/components/calls/use-recorder";
import { useRecordingSaver } from "@/components/calls/use-recording-saver";
import { useAppLevel } from "@/components/desktop/use-app-level";
import { invoke, type RecordingStatus } from "@/lib/desktop/bridge";
import { sendRecording } from "@/lib/calls/recording-actions";
import { endDesktopMeeting } from "@/lib/desktop/actions";

/**
 * A call recorded by the Mac app: the app captures the microphone and the
 * computer's sound into an MP3 it writes as it goes; this hook reads the new
 * bytes every few seconds and hands them to the browser recorder's saver
 * (pieces of 20 s under RLS, PROJ-BUG-01), then « Envoyer » as on the call's
 * page. If the app or the network fails, what was saved stays on the call.
 */

const FORMAT: RecorderFormat = ["audio/mpeg", "audio/mpeg", "mp3"];
// How often the new bytes are read from the app's file.
const READ_MS = 2000;

export type DesktopRecordingPhase =
  "starting" | "recording" | "saving" | "sending" | "sent" | "failed";
export type DesktopRecordingError = "capture" | "send" | "unauthorized";

export function useDesktopRecording({
  callId,
  organizationId,
  created = false,
}: {
  callId: string;
  organizationId: string;
  // A meeting created by the card: its slot ends when sent (endDesktopMeeting).
  created?: boolean;
}) {
  // Its callbacks are stable for a call: the effects below depend on them.
  const { onChunk, prepare, flush, whenSaved, failing } = useRecordingSaver({
    callId,
    organizationId,
    saved: [],
  });
  const [phase, setPhase] = useState<DesktopRecordingPhase>("starting");
  const [error, setError] = useState<DesktopRecordingError | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  // Paused from the pill: the app keeps capturing but writes nothing.
  const [paused, setPaused] = useState(false);
  const offset = useRef(0);
  const reading = useRef(false);
  const started = useRef(false);

  /** Hands the bytes written since the last read to the saver. */
  const readNew = useCallback(async () => {
    if (reading.current) return;
    reading.current = true;
    try {
      const status = await invoke<RecordingStatus>("recording_status");
      setElapsedMs(status.elapsedMs);
      if (status.bytes > offset.current) {
        const bytes = await invoke<ArrayBuffer>("recording_read", {
          offset: offset.current,
        });
        if (bytes.byteLength > 0) {
          offset.current += bytes.byteLength;
          onChunk(new Blob([bytes], { type: FORMAT[0] }), status.elapsedMs);
        }
      }
    } finally {
      reading.current = false;
    }
  }, [onChunk]);

  // Start once: open the take, then the capture.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      if (!(await prepare(FORMAT))) {
        // The card started the capture at the click: nothing to save it to.
        void invoke("recording_stop").catch(() => {});
        setError("unauthorized");
        return setPhase("failed");
      }
      try {
        await invoke("recording_start");
        setPhase("recording");
      } catch {
        setError("capture");
        setPhase("failed");
      }
    })();
  }, [prepare]);

  useEffect(() => {
    if (phase !== "recording") return;
    const timer = setInterval(() => void readNew(), READ_MS);
    return () => clearInterval(timer);
  }, [phase, readNew]);

  /** Stops the capture, saves the rest, then sends as the call's page does. */
  const stop = useCallback(async () => {
    setError(null);
    if (phase === "recording") {
      setPhase("saving");
      await invoke("recording_stop").catch(() => {});
      // The file is complete: the last bytes, then everything saved.
      while (reading.current) await new Promise((r) => setTimeout(r, 50));
      await readNew().catch(() => {});
      flush();
      await whenSaved();
    }
    setPhase("sending");
    // Before the send: the slot can still change while there is no audio.
    if (created) await endDesktopMeeting(callId).catch(() => null);
    const sent = await sendRecording(callId).catch(
      () => ({ ok: false }) as const,
    );
    if (!sent.ok) {
      setError("send");
      return setPhase("failed");
    }
    setPhase("sent");
  }, [phase, readNew, flush, whenSaved, callId, created]);

  /** Pause or resume; the state follows the app's answer. */
  const togglePause = useCallback(async () => {
    const next = !paused;
    await invoke("recording_pause", { paused: next })
      .then(() => setPaused(next))
      .catch(() => {});
  }, [paused]);

  const meterRef = useAppLevel(phase === "recording" && !paused);

  return {
    phase,
    error,
    elapsedMs,
    paused,
    meterRef,
    failingSave: failing,
    stop,
    togglePause,
  };
}
