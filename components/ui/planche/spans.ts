// Where a card sits on its lane, by its sort (12/12/2026, Ibé 09/12: « une
// échéance, un lancement, une période »): a deadline ends on its day, a
// launch starts on it, a period runs from its start to its end; a card with
// no sort (the deadlines of the Cadrage) stays centred on its day, as
// before. Pure.

import { CARD_GAP } from "@/lib/ui/planche/stack";
import {
  GHOST_WIDTH,
  OFFSET_BOUNDS,
  stepDay,
  xOf,
  type Geometry,
} from "@/lib/ui/planche/scale";

import type { BoardItem, BoardMove } from "./model";

/** A period is never narrower than its two grips. */
export const PERIOD_MIN = 28;
/** Under this width a period shows its type's icon only (its name on hover). */
export const PERIOD_ICON_ONLY = 96;

export type Span = {
  // In the track, from its left edge; `anchor`: the point of the card on
  // its (first) day, from the card's left edge.
  left: number;
  width: number;
  anchor: number;
  // A deadline without room before its day: its card after it.
  flipped?: boolean;
};

type Geo = Pick<Geometry, "min" | "px" | "cardWidth" | "anchor" | "flip">;

/** A card's place for a start (and a period's end), null « À dater ». */
export function spanOf(
  item: Pick<BoardItem, "timing">,
  offset: number | null,
  end: number | null | undefined,
  geo: Geo,
): Span | null {
  if (offset === null) return null;
  const x = xOf(offset, geo);
  switch (item.timing) {
    case "deadline":
      if (geo.flip && x - geo.cardWidth < 0)
        return { left: x, width: geo.cardWidth, anchor: 0, flipped: true };
      return {
        left: x - geo.cardWidth,
        width: geo.cardWidth,
        anchor: geo.cardWidth,
      };
    case "launch":
      return { left: x, width: geo.cardWidth, anchor: 0 };
    case "period": {
      const last = end ?? offset;
      return {
        left: x,
        width: Math.max(PERIOD_MIN, xOf(Math.max(last, offset), geo) - x),
        anchor: 0,
      };
    }
    default:
      return { left: x - geo.anchor, width: geo.cardWidth, anchor: geo.anchor };
  }
}

/** The point of a card on its day, from its left edge (the drag snaps it). */
export const anchorOf = (item: Pick<BoardItem, "timing">, geo: Geo) =>
  item.timing === "deadline"
    ? geo.cardWidth
    : item.timing === "launch" || item.timing === "period"
      ? 0
      : geo.anchor;

/**
 * A busy week, cards of different widths (a period is as long as it runs):
 * the earliest first, each on the first row where it starts after the card
 * before it ends (stackRows of lib/ui/planche/stack.ts, with a width each).
 */
export function stackSpans(
  cards: { key: string; left: number; width: number }[],
  gap = CARD_GAP,
): { rows: Map<string, number>; count: number } {
  const ends: number[] = [];
  const rows = new Map<string, number>();
  for (const c of [...cards].sort((a, b) => a.left - b.left)) {
    let row = ends.findIndex((end) => c.left >= end + gap);
    if (row < 0) {
      ends.push(Number.NEGATIVE_INFINITY);
      row = ends.length - 1;
    }
    ends[row] = c.left + c.width;
    rows.set(c.key, row);
  }
  return { rows, count: Math.max(1, ends.length) };
}

/** The days a board must show: each start, and each period's end. */
export const boardOffsets = (items: Pick<BoardItem, "offset" | "end">[]) =>
  items.flatMap((i) =>
    i.offset === null ? [] : i.end != null ? [i.offset, i.end] : [i.offset],
  );

/**
 * A card moved from the keyboard: an arrow is a day (Maj: a week), a
 * period moves as a block; Alt + an arrow stretches a period's end, never
 * before its start. Null: the key does nothing here.
 */
export function keyMove(
  item: BoardItem,
  key: string,
  alt: boolean,
  week: boolean,
): BoardMove | null {
  if (item.offset === null || (key !== "ArrowLeft" && key !== "ArrowRight"))
    return null;
  const dir = key === "ArrowRight" ? 1 : -1;
  const period = item.timing === "period" && item.end != null;
  // Alt only changes something for a period: any other card moves as
  // before (the deadlines of the Cadrage keep their keys).
  if (alt && period) {
    const end = stepDay(item.end as number, dir, week, OFFSET_BOUNDS);
    return { lane: item.lane, offset: item.offset, end: Math.max(item.offset, end) };
  }
  const offset = stepDay(item.offset, dir, week, OFFSET_BOUNDS);
  if (!period) return { lane: item.lane, offset };
  const end = (item.end as number) + offset - item.offset;
  return { lane: item.lane, offset, end: Math.min(OFFSET_BOUNDS.max, end) };
}

/** The ghost of a card being moved: wider than the card to say its day in
 * full, kept on the same day — centred, or from its edge on its day (a
 * deadline grows to the left, a launch to the right); a period as long as
 * it runs. */
export function ghostBox(
  item: Pick<BoardItem, "timing">,
  drag: { left: number; top: number; width: number },
) {
  if (item.timing === "period")
    return { left: drag.left, top: drag.top, width: drag.width };
  const width = Math.max(drag.width, GHOST_WIDTH);
  const grow = width - drag.width;
  const left =
    item.timing === "deadline"
      ? drag.left - grow
      : item.timing === "launch"
        ? drag.left
        : drag.left - grow / 2;
  return { left, top: drag.top, width };
}
