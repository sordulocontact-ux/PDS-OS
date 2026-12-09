"use client";

import type { ReactNode } from "react";

import type { RecorderSource } from "@/components/calls/recorder-media";
import { Button } from "@/components/ui/button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

/**
 * Before recording, the choice and the gesture in one (Sacha 02/12/2026:
 * the two cards « Que faut-il enregistrer ? » took the room of the step):
 * the usual way as the main button — the call's tab for a call in visio,
 * else the microphone —, the other way beside it in outline, then one line
 * of how-to. The tab unavailable (browser) or its sharing just failed: the
 * microphone alone. In the Mac app, which records Meet and Zoom by itself:
 * one outline button, the microphone, for a meeting in the room.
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
}) {
  const t = fr.calls.recorder;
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
  const help = [
    main === "tab" ? t.sources.tab.hint : null,
    videoCall && !tabSupported ? t.tabUnavailable : null,
    t.reminder,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {callout}
      <div className="flex flex-wrap items-center gap-2">
        <Button size={size} onClick={() => onStart(main)} disabled={starting}>
          {label}
        </Button>
        {other && (
          <Button
            variant="outline"
            size={size}
            onClick={() => onStart(other)}
            disabled={starting}
          >
            {t.sources[other].button}
          </Button>
        )}
        {compact?.beside}
      </div>
      <p className="text-caption text-[color:var(--text-tertiary)]">{help}</p>
    </>
  );
}
