"use client";

import { useEffect, useRef, useState } from "react";

import { FloatingCard } from "@/components/desktop/floating-card";
import { useAppLevel } from "@/components/desktop/use-app-level";
import { AudioMeter } from "@/components/ui/audio-meter";
import {
  DESKTOP_EVENTS,
  inDesktopApp,
  invoke,
  listen,
  type DictationState,
  type InsertOutcome,
} from "@/lib/desktop/bridge";
import { desktop } from "@/lib/i18n/fr/desktop";
import { voice } from "@/lib/i18n/fr/voice";
import { postDictation } from "@/lib/voice/client";

const fr = { desktop, voice };

// A message (copied, an error) stays this long before the pill goes.
const MESSAGE_MS = 2500;

type Phase =
  | { name: "idle" }
  | { name: "listening" }
  | { name: "transcribing" }
  | { name: "message"; text: string };

/**
 * The pill of the Mac app's dictation shortcut (as Wispr Flow): it listens
 * while the shortcut is held, then the app hands over the audio, the text
 * comes back from /api/voice/transcribe (the dictation of the app) and the
 * app types it where the cursor is. It never takes the focus or the mouse.
 */
export function DesktopDictation() {
  const t = fr.desktop.dictation;
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const meterRef = useAppLevel(phase.name === "listening");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Opened in a browser, outside the Mac app: nothing to listen to.
    if (!inDesktopApp()) return;
    const finish = (text: string | null) => {
      if (timer.current) clearTimeout(timer.current);
      if (!text) {
        setPhase({ name: "idle" });
        return void invoke("dictation_hide").catch(() => {});
      }
      setPhase({ name: "message", text });
      timer.current = setTimeout(() => finish(null), MESSAGE_MS);
    };

    async function transcribe() {
      setPhase({ name: "transcribing" });
      const audio = await invoke<ArrayBuffer>("dictation_audio").catch(
        () => null,
      );
      if (!audio || audio.byteLength === 0)
        return finish(fr.voice.errors.nothing_heard);
      const answer = await postDictation(
        new File([audio], "dictee.mp3", { type: "audio/mpeg" }),
      );
      if (!answer.ok) return finish(fr.voice.errors[answer.error]);
      const outcome = await invoke<InsertOutcome>("dictation_insert", {
        text: answer.text,
      }).catch(() => "copied" as const);
      finish(outcome === "copied" ? t.copied : null);
    }

    return listen<DictationState>(DESKTOP_EVENTS.dictation, ({ state }) => {
      if (timer.current) clearTimeout(timer.current);
      if (state === "listening") setPhase({ name: "listening" });
      else void transcribe();
    });
  }, [t]);

  if (phase.name === "idle") return null;

  return (
    <FloatingCard window="dictation" variant="pill">
      {phase.name === "listening" ? (
        <AudioMeter
          ref={meterRef}
          label={t.level}
          size="xs"
          className="w-32 [--meter-fill-over:var(--text-on-dark)]"
        />
      ) : (
        <span aria-live="polite">
          {phase.name === "transcribing" ? t.transcribing : phase.text}
        </span>
      )}
    </FloatingCard>
  );
}
