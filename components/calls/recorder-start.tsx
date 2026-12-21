"use client";

import { useState, type ReactNode } from "react";

import type { RecorderSource } from "@/components/calls/recorder-media";
import { Button } from "@/components/ui/button";
import { Fold } from "@/components/ui/fold";
import { ToneCallout } from "@/components/ui/tone-callout";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

/**
 * Before recording (Sacha 16/12/2026, proto « Carte du call »): the usual
 * way as the one main button — the call's tab for a call in visio, else the
 * microphone —, a gesture of the module at the far end (`compact.beside`:
 * « Annuler le call »), and under « Enregistrer autrement » the other
 * source and the file. A click on a way shows what to do first (the tab to
 * share, warn the participants), then « Commencer l'enregistrement » asks
 * the browser: the how-to comes when it is needed, not as a standing line.
 * The tab unavailable (browser) or its sharing just failed: the microphone
 * alone. In the Mac app, which records Meet and Zoom by itself: one outline
 * button, the microphone, for a meeting in the room.
 * `compact` (a step's card): its own label, a gesture of the module beside.
 */
export function RecorderStart({
  tabSupported,
  videoCall,
  tabFailed = false,
  starting,
  problem,
  onStart,
  compact,
  inDesktopApp = false,
  upload,
}: {
  tabSupported: boolean;
  videoCall: boolean;
  // Sharing the tab just failed: the microphone alone is offered.
  tabFailed?: boolean;
  starting: boolean;
  problem: { text: string; tone: "danger" | "warning" } | null;
  onStart: (source: RecorderSource) => void;
  compact?: { label: string; beside?: ReactNode };
  // In the Mac app (useInDesktopApp).
  inDesktopApp?: boolean;
  // The file drop, kept with the other ways (not in the Mac app).
  upload?: ReactNode;
}) {
  const t = fr.calls.recorder;
  const [chosen, setChosen] = useState<RecorderSource | null>(null);
  const label = starting ? t.starting : (compact?.label ?? t.start);
  const size = compact ? "lg" : "default";
  const callout = problem && (
    <ToneCallout tone={problem.tone} role="alert">
      {problem.text}
    </ToneCallout>
  );

  if (inDesktopApp)
    return (
      <>
        {callout}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size={size}
            onClick={() => onStart("mic")}
            disabled={starting}
          >
            {label}
          </Button>
          {compact?.beside}
        </div>
      </>
    );

  const tabOk = tabSupported && !tabFailed;
  const main: RecorderSource = tabOk && videoCall ? "tab" : "mic";
  const other: RecorderSource | null = tabOk
    ? main === "tab"
      ? "mic"
      : "tab"
    : null;
  // The tab lost (cancelled, no sound) while it was chosen: back to the choice.
  const source = chosen === "tab" && !tabOk ? null : chosen;

  if (source)
    return (
      <>
        {callout}
        <ToneCallout tone="info">
          <div className="grid gap-1">
            {source === "tab" && <p>{t.sources.tab.hint}</p>}
            <p>{t.reminder}</p>
          </div>
        </ToneCallout>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            variant="outline"
            size={size}
            onClick={() => setChosen(null)}
            disabled={starting}
          >
            {t.back}
          </Button>
          <Button
            size={size}
            onClick={() => onStart(source)}
            disabled={starting}
          >
            {starting ? t.starting : t.start}
          </Button>
        </div>
      </>
    );

  return (
    <>
      {callout}
      <div className="flex flex-wrap items-center gap-2">
        <Button size={size} onClick={() => setChosen(main)}>
          {compact?.label ?? t.start}
        </Button>
        {compact?.beside && (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {compact.beside}
          </div>
        )}
      </div>
      {videoCall && !tabSupported && (
        <p className="text-caption text-[color:var(--text-tertiary)]">
          {t.tabUnavailable}
        </p>
      )}
      {(other || upload) && (
        <Fold summary={t.other}>
          <div className="flex flex-col items-start gap-3">
            {other && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setChosen(other)}
              >
                {t.sources[other].button}
              </Button>
            )}
            {upload}
          </div>
        </Fold>
      )}
    </>
  );
}
