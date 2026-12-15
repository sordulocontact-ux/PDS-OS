"use client";

import { useRef } from "react";

import { usePoBubbleAside } from "@/components/assistant/use-bubble-aside";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

import { TalkPanel } from "./talk-panel";
import { TalkThread } from "./talk-thread";
import type { BriefTalkLookProps } from "./brief-talk-props";
import { useTalkFrame } from "./use-talk-frame";

const w = talkWords;

/**
 * The conversation presentation of a brief (proto brief-questions, version
 * 13, Sacha 14/12/2026; kept, `BRIEF_LOOK = "thread"` to use it), whatever
 * the brief: the thread alone in one column
 * centred in the page (PO's recap, the questions asked and their answers,
 * the Brief read back at the end), and under it, on the same column, the
 * question panel in the place of a composer, kept at the bottom of the
 * screen — or, once nothing required is missing, the end's row of buttons
 * (`end`, the brief's own) after the Brief read back. The panel and the
 * row stay in the flow under the thread: they take their own height, so
 * nothing of the thread is ever under them once it is framed. Full width
 * at the bottom of a phone, where PO's bubble steps aside.
 */
export function BriefTalkThread({
  talk,
  questions,
  intro,
  lead,
  preface,
  head,
  document,
  end,
  after,
  tall = true,
  frameOnOpen,
  dockId,
}: BriefTalkLookProps) {
  const ending = talk.state.phase === "end" && !talk.override;
  const thread = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  // On a phone, the bubble steps aside while the panel (or « Reprendre les
  // questions ») is on the screen, and rises above the end's docked row.
  usePoBubbleAside(dock, ending ? "lift" : "hide");
  useTalkFrame({
    thread,
    dock,
    ending,
    framed: frameOnOpen ?? tall,
    // Every change of what is asked or said moves the frame.
    key: [
      talk.state.thread.length,
      talk.state.phase,
      talk.override?.mode ?? "",
      talk.shown?.key ?? "",
      talk.draft.sub,
      talk.closed,
    ].join("|"),
  });

  const column = (
    <div
      className={cn(
        "mx-auto flex w-full max-w-3xl min-w-0 flex-col",
        tall && "min-h-[calc(100dvh-var(--project-bar-height)-12rem)]",
      )}
    >
      {head && <div className="flex justify-end pb-4">{head}</div>}
      <div ref={thread} className="flex-1 pb-6">
        <TalkThread
          entries={talk.state.thread}
          intro={w.thread.intro(intro)}
          start={w.thread.start}
          lead={lead}
          preface={preface}
          document={document(talk.open)}
          onOpen={talk.open}
          topicOf={(key) =>
            questions.find((q) => q.key === key)?.topic ?? key
          }
          w={w}
        />
      </div>
      <div
        ref={dock}
        id={dockId}
        tabIndex={dockId ? -1 : undefined}
        className={cn(
          "z-10 outline-none max-sm:-mx-4 max-sm:pt-3",
          // The panel stays at the bottom of the screen; the end's row comes
          // after the Brief read back (docked on a phone only).
          ending
            ? "pb-4 max-sm:sticky max-sm:bottom-0 max-sm:pb-0"
            : "sticky bottom-0 bg-[linear-gradient(to_bottom,transparent,var(--surface-page)_1.25rem)] pt-5 pb-4 max-sm:pb-0",
        )}
      >
        {ending ? end(() => talk.pick(true)) : <TalkPanel talk={talk} w={w} />}
      </div>
    </div>
  );
  if (!after) return column;
  return (
    <div className="flex min-w-0 flex-col gap-8">
      {column}
      {ending && after}
    </div>
  );
}
