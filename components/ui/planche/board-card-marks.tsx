import type { PointerEvent } from "react";

import { planche } from "@/lib/i18n/fr/planche";
import { cn } from "@/lib/utils";

import type { BoardTiming } from "./model";

const t = planche;

// The sort of a card, said by its shape, never by a colour (colour is kept
// for states; Sacha 11/12/2026 after Ibé 09/12): drawn over the card's
// edges, in the ink of the graduations.

/** The frame of a card of each sort: the edge on its day is square. */
export const timingFrame: Record<BoardTiming, string> = {
  // Ends on its day: square at the right, where its post stands.
  deadline: "rounded-r-none",
  // Starts on its day: square at the left, where its dot sits.
  launch: "rounded-l-none",
  // Runs over days: a tinted bar, as long as it runs.
  period: "bg-[var(--surface-soft)]",
};

const tick =
  "pointer-events-none absolute -top-1.5 h-[5px] w-0.5 bg-[var(--text-tertiary)]";

/**
 * A deadline: a post on its right edge, rising over the card (« la ligne
 * d'arrivée »). A launch: a dot on its left edge (« le départ »). A period:
 * a tick over each end.
 */
export function TimingMarks({
  timing,
  flipped = false,
}: {
  timing: BoardTiming;
  // A deadline's post on its left edge.
  flipped?: boolean;
}) {
  if (timing === "deadline")
    return (
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-1.5 -bottom-px w-0.5 rounded-t-full bg-[var(--text-secondary)]",
          flipped ? "-left-px" : "-right-px",
        )}
      />
    );
  if (timing === "launch")
    return (
      <>
        <span aria-hidden className={cn(tick, "-left-px")} />
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 -left-[5px] size-2 -translate-y-1/2 rounded-full bg-[var(--text-secondary)] ring-2 ring-card"
        />
      </>
    );
  return (
    <>
      <span aria-hidden className={cn(tick, "-left-px")} />
      <span aria-hidden className={cn(tick, "-right-px")} />
    </>
  );
}

/** The grips of a period, at its two ends: pressed and dragged sideways
 * they stretch it (mouse and pen; on a touch screen and from the keyboard
 * its panel and Alt + arrows do). Seen on hover, focus and selection. */
export function PeriodGrips({
  shown,
  onStretch,
}: {
  shown: boolean;
  onStretch: (edge: "start" | "end", e: PointerEvent<HTMLElement>) => void;
}) {
  const grip = (edge: "start" | "end") => (
    <span
      key={edge}
      aria-hidden
      title={edge === "start" ? t.stretchStart : t.stretchEnd}
      data-grip={edge}
      onPointerDown={(e) => onStretch(edge, e)}
      className={cn(
        "absolute inset-y-0 z-[1] flex w-2.5 cursor-ew-resize items-center justify-center opacity-0 transition-opacity duration-[var(--duration-fast)] group-hover/card:opacity-100 group-focus-visible/card:opacity-100 motion-reduce:transition-none [@media(pointer:coarse)]:hidden",
        edge === "start" ? "left-0" : "right-0",
        shown && "opacity-100",
      )}
    >
      <span className="h-3.5 w-0.5 rounded-full bg-[var(--border-hover)]" />
    </span>
  );
  return (
    <>
      {grip("start")}
      {grip("end")}
    </>
  );
}
