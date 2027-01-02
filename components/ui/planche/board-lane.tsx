import type { HTMLAttributes, ReactNode } from "react";

import { ViewLink } from "@/components/ui/view-link";
import { planche } from "@/lib/i18n/fr/planche";
import { dayOf, weekdayOf } from "@/lib/ui/planche/days";
import {
  markerRows,
  ticks,
  xOf,
  type Geometry,
} from "@/lib/ui/planche/scale";
import { formatDay } from "@/lib/utils/day";
import { cn } from "@/lib/utils";

import type { BoardLane, BoardMarker } from "./model";

const t = planche;

/** The graduations of a lane: a hairline per tick, J marked. */
function Grid({ geo }: { geo: Geometry }) {
  return ticks(geo).map((j) => (
    <span
      key={j}
      aria-hidden
      className={cn(
        "absolute inset-y-0 w-px",
        j === 0
          ? "bg-[var(--selection)] opacity-50"
          : "bg-[var(--border-hairline)]",
      )}
      style={{ left: xOf(j, geo) }}
    />
  ));
}

/**
 * One release's lane: its name and day stuck to the left while the frieze
 * scrolls, then its track (graduations, « Aujourd'hui » when it falls in
 * it, the cards stacked in `rows`).
 */
// The band kept free at the top of a track for « Aujourd'hui »: no card
// starts in it, so the label is never under one nor under the lane's name.
export const TODAY_BAND = 18;

const markerLine: Record<BoardMarker["tone"], string> = {
  today: "border-l border-dashed border-[color:var(--selection)]",
  strong: "-ml-px w-0.5 bg-[var(--text-primary)] opacity-55",
};

/** The names of the marked days, above the lanes. */
export function BoardMarkers({
  markers,
  geo,
}: {
  markers: BoardMarker[];
  geo: Geometry;
}) {
  // Days close together: a name that would cover another goes a line down.
  const xs = markers.map((m) => ({ ...m, x: xOf(m.offset, geo) }));
  const lines = markerRows(xs);
  const placed = xs.map((m, i) => ({ ...m, row: lines[i] }));
  const rows = Math.max(0, ...lines) + 1;
  return (
    <div
      className="relative border-b border-[color:var(--border-hairline)]"
      style={{ height: rows * 28 + 8, marginLeft: geo.label }}
    >
      {placed.map((m) => (
        <span
          key={m.key}
          className={cn(
            "absolute -translate-x-1/2 rounded-[var(--radius-sm)] border px-2 text-[length:var(--type-micro)] leading-[22px] whitespace-nowrap",
            m.tone === "strong"
              ? "border-transparent bg-[var(--surface-inverse)] font-[550] text-[color:var(--text-on-dark)]"
              : "border-[color:var(--selection)] bg-card text-[color:var(--selection)]",
          )}
          style={{ left: m.x, top: 4 + m.row * 28 }}
        >
          {m.label}
        </span>
      ))}
    </div>
  );
}

export function BoardLaneRow({
  lane,
  geo,
  rows,
  today,
  guide,
  guideEnd = null,
  markers,
  children,
}: {
  lane: BoardLane;
  geo: Geometry;
  rows: number;
  // Today in J-n of this lane's release.
  today: number | null;
  // The day a card being moved would land on, in this lane, and a
  // period's end.
  guide: number | null;
  guideEnd?: number | null;
  // Days marked across the lanes, named by BoardMarkers above them.
  markers?: BoardMarker[];
  children: ReactNode;
}) {
  const showToday = today !== null && today > geo.min && today < geo.max;
  const band = today !== null ? TODAY_BAND : 0;
  return (
    <div
      data-lane={lane.key}
      className={cn(
        "relative border-b border-[color:var(--border-hairline)] last-of-type:border-b-0",
        geo.label && "flex",
      )}
    >
      <div
        className={cn(
          "sticky left-0 z-[2] flex bg-card px-4 pt-2.5",
          geo.label
            ? "shrink-0 flex-col items-start border-r border-[color:var(--border-hairline)] pb-2.5"
            : "w-max items-baseline gap-2",
        )}
        style={geo.label ? { width: geo.label } : undefined}
      >
        {lane.href ? (
          <ViewLink
            href={lane.href}
            className="font-[550] text-foreground no-underline hover:underline"
          >
            {lane.name}
          </ViewLink>
        ) : (
          <span className="font-[550]">{lane.name}</span>
        )}
        {lane.late && (
          <span className="text-[length:var(--type-caption)] text-[color:var(--tone-danger-fg)]">
            {lane.late}
          </span>
        )}
        {lane.date && !lane.hideDate && (
          <span className="text-[length:var(--type-caption)] text-[color:var(--text-tertiary)]">
            {formatDay(lane.date)}
          </span>
        )}
        {lane.action && <span className="self-center">{lane.action}</span>}
      </div>
      <div
        data-track
        className="relative"
        style={{
          height: rows * geo.rowHeight + 12 + band,
          width: geo.label ? geo.width : undefined,
        }}
      >
        <Grid geo={geo} />
        {markers?.map((m) => (
          <span
            key={m.key}
            aria-hidden
            className={cn("absolute inset-y-0", markerLine[m.tone])}
            style={{ left: xOf(m.offset, geo) }}
          />
        ))}
        {showToday && (
          // In its own band at the top of the track; its dashed line runs
          // down under it.
          <span
            className="absolute top-0 z-[1] -translate-x-1/2 rounded-[var(--radius-sm)] bg-card px-1 text-[length:var(--type-micro)] leading-4 whitespace-nowrap text-[color:var(--selection)]"
            style={{ left: xOf(today, geo) }}
          >
            {t.today}
          </span>
        )}
        {showToday && (
          <span
            aria-hidden
            className="absolute inset-y-0 border-l border-dashed border-[color:var(--selection)]"
            style={{ left: xOf(today, geo) }}
          />
        )}
        {[guide, guideEnd].map(
          (day, i) =>
            day !== null && (
              <span
                key={i}
                aria-hidden
                className="pointer-events-none absolute inset-y-0 z-[1] -ml-px w-0.5 bg-[var(--selection)]"
                style={{ left: xOf(day, geo) }}
              />
            ),
        )}
        {children}
      </div>
    </div>
  );
}

/** The J-n axis under the lanes; the close view of a single release says
 * the day of the week under each day. */
export function BoardAxis({
  geo,
  releaseDay,
  handlers,
  tick,
}: {
  geo: Geometry;
  // A single release: its day, for the days of the week.
  releaseDay: string | null;
  // The zoom by the axis (useBoardZoom): press, drag sideways, double-click.
  handlers: HTMLAttributes<HTMLDivElement>;
  // A tick's own words (the date), instead of J-n.
  tick?: (j: number) => { main: string; sub?: string };
}) {
  const weekdays = !tick && geo.mode === "close" && releaseDay !== null;
  return (
    // Its graduations are drawn for the eye; the gesture is named for
    // assistive technologies, its keyboard way is + / − / 0 on the board.
    <div
      role="img"
      aria-label={t.axis}
      title={t.axis}
      {...handlers}
      className={cn(
        "relative cursor-ew-resize touch-none border-t border-[color:var(--border-hairline)] select-none [@media(hover:hover)]:hover:bg-[var(--surface-soft)]",
        weekdays || tick ? "h-13" : "h-10",
      )}
      style={{ marginLeft: geo.label }}
    >
      {ticks(geo).map((j) => (
        <span
          key={j}
          className="absolute top-1.5 flex -translate-x-1/2 flex-col items-center text-[length:var(--type-micro)] leading-[15px] whitespace-nowrap text-[color:var(--text-tertiary)]"
          style={{ left: xOf(j, geo) }}
        >
          <span
            className={cn(
              j === 0 && "font-[550] text-[color:var(--text-secondary)]",
            )}
          >
            {tick ? tick(j).main : t.jn(j)}
          </span>
          {tick && (
            <span className="text-[color:var(--text-muted)]">{tick(j).sub}</span>
          )}
          {weekdays && releaseDay && (
            <span className="text-[color:var(--text-muted)]">
              {weekdayOf(dayOf(releaseDay, j) ?? releaseDay)}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
