"use client";

import { cn } from "@/lib/utils";

// The reading follows the pointer with a little delay, as everything that
// moves in the app (Sacha 30/11/2026); none when a reduced motion is asked.
const GLIDE =
  "transition-[left,top,translate] duration-[var(--duration-base)] ease-[var(--ease-out)] motion-reduce:transition-none";
/**
 * What the pointer reads on the curve, where it reads it (Sacha 30/11/2026):
 * the line down the chart, the point, and its day and balance just above
 * the point (under it near the top, kept inside the chart at the edges).
 * Each moves to the next point with a little delay; `glide` false: it jumps.
 */
export function ChartReading({
  x,
  y,
  glide,
  day,
  kind,
  value,
}: {
  x: number;
  y: number;
  glide: boolean;
  day: string;
  kind: string;
  value: string;
}) {
  const motion = glide ? GLIDE : "transition-none";
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-[var(--text-tertiary)]",
          motion,
        )}
        style={{ left: `${x}%` }}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute size-2.5 -translate-1/2 rounded-full bg-[var(--text-primary)] ring-2 ring-card",
          motion,
        )}
        style={{ left: `${x}%`, top: `${y}%` }}
      />
      <span
        aria-live="polite"
        className={cn(
          "pointer-events-none absolute z-10 flex w-max flex-col gap-0.5 rounded-lg border border-border bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-md",
          motion,
          // Above the point, under it when the point is near the top.
          y > 22 ? "-translate-y-[calc(100%+12px)]" : "translate-y-3",
          // Centered on the point, kept inside the chart at its edges.
          x < 12
            ? "-translate-x-2"
            : x > 88
              ? "-translate-x-[calc(100%-8px)]"
              : "-translate-x-1/2",
        )}
        style={{ left: `${x}%`, top: `${y}%` }}
      >
        <span className="text-[color:var(--text-secondary)]">
          {day} · {kind}
        </span>
        <span className="font-semibold tabular-nums">{value}</span>
      </span>
    </>
  );
}
