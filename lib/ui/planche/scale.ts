// The geometry of the Planche (proto briefs-moins-algo.html, « Planche 3 »):
// an axis in days from the release (J-n), its scale in pixels per day, the
// three zoom levels, the day under a point, the graduations, the size of a
// card at each scale. Pure, import-free: `pnpm test` runs it as is
// (scripts/planche.test.mjs).

/** Room on each side of the axis, in pixels. */
export const BOARD_PAD = 16;

/** The scale's bounds: the pinch never goes past them. */
export const ZOOM_MIN = 5;
export const ZOOM_MAX = 64;

/** How a card is drawn: its icon and J-n (large), its name (normal), its
 * name and full day (close). */
export type BoardMode = "compact" | "normal" | "close";

/** The view the board opens on (« la vue entière »): the whole plan in its
 * frame, within readable bounds (a narrow frame scrolls). Double-click on
 * the axis, « Ajuster » and 0 come back to it. */
export const defaultPx = (fit: number, least = 14) =>
  Math.max(least, Math.min(24, fit));

/** The least for a board that keeps its last card in the frame: closer days
 * than the others, never so close that a card loses its name (`modeOf`). */
const LEAST_FIT_LAST = 11;

/** Pixels of an axis drag for a factor e (about x2.7). */
export const AXIS_DRAG = 160;

/**
 * The scale while dragging on the axis (Sacha, 04/12/2026: « zoomer
 * dézoomer en cliquant sur ou entre les dates et glisser »): to the right
 * stretches time (larger days), to the left shrinks it, continuously, within
 * the scale's bounds.
 */
export const axisDragPx = (startPx: number, dx: number) =>
  clampPx(startPx * Math.exp(dx / AXIS_DRAG));

/** The first day to draw for `day` to sit at `at` pixels from the frame's
 * left edge (scroll included) at `px` per day. */
export const fromForDay = (px: number, day: number, at: number) =>
  day - (at - BOARD_PAD) / px;

export const clampPx = (px: number) =>
  Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, px));

/** The days the plan covers: five weeks before the release at least, a week
 * after, and room around the first and last action. */
export function planRange(offsets: number[]): { min: number; max: number } {
  return {
    min: Math.min(-35, ...offsets) - 3,
    max: Math.max(7, ...offsets) + 5,
  };
}

export type Geometry = {
  // First and last day drawn.
  min: number;
  max: number;
  // Pixels per day, and the scale that fits the plan in the frame.
  px: number;
  fit: number;
  mode: BoardMode;
  // Card size, the point of the card on its day, a row's height.
  cardWidth: number;
  anchor: number;
  rowHeight: number;
  // Width of the drawing, axis and both pads.
  width: number;
  // A deadline without room before its day is drawn after it.
  flip?: boolean;
  // The column of the lanes' names, left of the drawing (not in `width`).
  label?: number;
};

/** A board's own card size, and its deadlines flipped (the Planning). */
export type BoardCards = {
  width: number;
  row: number;
  flip?: boolean;
  // The lanes' names in a column of this width, left of their cards.
  label?: number;
  // The axis runs on until the last card starting on its day fits: asked by
  // `fitLast`, its day (`lastStart`) given by the board.
  fitLast?: boolean;
  lastStart?: number;
};

export const modeOf = (px: number): BoardMode =>
  px < 11 ? "compact" : px >= 30 ? "close" : "normal";

// Large view: the icon and J-n (Sacha 04/12/2026: icons on the frieze in the
// large view only); normal and close: the name, the J-n and its day.
const CARD: Record<BoardMode, { width: number; row: number }> = {
  compact: { width: 84, row: 44 },
  normal: { width: 124, row: 56 },
  close: { width: 180, row: 56 },
};
// Following the plan (the Marketing page), a card says where its action
// stands (« À vous · Choisir qui produit »), whole, on two lines at most:
// wider and taller; its large view has room for the state's dot.
const WIDE: Record<BoardMode, { width: number; row: number }> = {
  compact: { width: 96, row: 44 },
  normal: { width: 200, row: 68 },
  close: { width: 240, row: 68 },
};

/** A card being moved says its day in full (« J-12 · mar. 24/11 »). */
export const GHOST_WIDTH = 180;

/**
 * The drawing for a frame `inner` pixels wide (pads excluded): `px` null is
 * the normal view; `from` the first day asked for (a zoom anchored on a day),
 * kept within what shows the plan.
 */
export function geometry(
  offsets: number[],
  inner: number,
  px: number | null,
  from: number | null,
  wide = false,
  cards?: BoardCards,
): Geometry {
  const range = planRange(offsets);
  const span = range.max - range.min;
  const last = cards?.lastStart;
  // The last card is as wide at any scale: the days share what it leaves.
  const fit = Math.min(
    Math.max(1, inner) / span,
    last === undefined
      ? Infinity
      : Math.max(1, inner - cards!.width) / (last - range.min),
  );
  const scale = clampPx(
    px ?? defaultPx(fit, last === undefined ? undefined : LEAST_FIT_LAST),
  );
  const visible = Math.max(1, inner) / scale;
  let { min, max } = range;
  if (last !== undefined) max = Math.max(max, last + cards!.width / scale);
  // Zoomed out past the plan: the frame shows more days, the plan a bit
  // right of the middle (what precedes the release is the plan).
  if (visible > max - min) {
    const wanted = from ?? range.min - (visible - (max - min)) * 0.55;
    min = Math.max(max - visible, Math.min(range.min, wanted));
    max = min + visible;
  }
  const mode = modeOf(scale);
  const card =
    cards && mode !== "compact" ? cards : wide ? WIDE[mode] : CARD[mode];
  return {
    min,
    max,
    px: scale,
    fit,
    mode,
    cardWidth: card.width,
    // Compact: the icon's centre; else the card's middle (a tick marks it).
    anchor: mode === "compact" ? 16 : Math.round(card.width / 2),
    rowHeight: card.row,
    flip: cards?.flip,
    width: Math.round((max - min) * scale + BOARD_PAD * 2),
  };
}

/** The x of a day in the drawing. */
export const xOf = (day: number, g: Pick<Geometry, "min" | "px">) =>
  Math.round(BOARD_PAD + (day - g.min) * g.px);

/** The day under an x of the drawing, snapped to a whole day and kept off
 * the edges. */
export function dayAt(x: number, g: Pick<Geometry, "min" | "max" | "px">) {
  const day = Math.round((x - BOARD_PAD) / g.px + g.min);
  return Math.max(Math.ceil(g.min) + 1, Math.min(Math.floor(g.max) - 1, day));
}

// Under this many pixels a day, the daily labels (« J-25 ») touch: one day
// in two is labelled.
const DAILY_LABEL_MIN_PX = 44;

/** The graduations of a scale: a fortnight, a week, a day (one in two while
 * the days are too narrow for their labels); J always. */
export function ticks(
  g: Pick<Geometry, "min" | "max" | "mode"> & { px?: number },
): number[] {
  const daily = g.px !== undefined && g.px < DAILY_LABEL_MIN_PX ? 2 : 1;
  const step = g.mode === "compact" ? 14 : g.mode === "close" ? daily : 7;
  const out: number[] = [];
  for (let j = Math.ceil(g.min / step) * step; j <= g.max; j += step)
    out.push(j);
  if (!out.includes(0)) out.push(0);
  return out.sort((a, b) => a - b);
}

/**
 * A new scale anchored on a point of the frame: the day under `offset`
 * (pixels from the frame's left edge, scroll included in `scroll`) stays
 * under it. Without a point (the control, the keyboard), J stays at three
 * quarters of the frame: what precedes the release shows.
 */
export function zoomAround(
  g: Pick<Geometry, "min" | "px">,
  nextPx: number,
  frame: { width: number; scroll: number },
  offset: number | null,
): { px: number; from: number; at: number; day: number } {
  const at = offset ?? frame.width * 0.75;
  const day =
    offset === null ? 0 : (at + frame.scroll - BOARD_PAD) / g.px + g.min;
  const px = clampPx(nextPx);
  return { px, from: day - (at - BOARD_PAD) / px, at, day };
}

/** Where to scroll once the new drawing is laid out, for the day to stay at
 * `at`. */
export const scrollFor = (
  g: Pick<Geometry, "min" | "px">,
  day: number,
  at: number,
) => Math.max(0, BOARD_PAD + (day - g.min) * g.px - at);

/** Whether a scale is still the view the board opened on. */
export const isDefaultView = (px: number, fit: number) =>
  Math.abs(defaultPx(fit) - px) < 0.5;

/** A day moved from the keyboard: an arrow is a day, with Maj a week. */
export function stepDay(
  day: number,
  direction: -1 | 1,
  week: boolean,
  bounds: { min: number; max: number },
) {
  return Math.max(
    bounds.min,
    Math.min(bounds.max, day + direction * (week ? 7 : 1)),
  );
}

/** The bounds of an action's offset (the base refuses beyond a year). */
export const OFFSET_BOUNDS = { min: -365, max: 365 } as const;

/** The line of each name above the lanes, so that none covers another: the
 * earliest first, on the first line where it starts after the one before
 * (its width estimated from its length). */
export function markerRows(marks: { x: number; label: string }[]): number[] {
  const ends: number[] = [];
  const rows = marks.map(() => 0);
  marks
    .map((m, i) => ({ ...m, i, half: (m.label.length * 7 + 18) / 2 }))
    .sort((a, b) => a.x - b.x)
    .forEach((m) => {
      let row = ends.findIndex((end) => m.x - m.half >= end + 4);
      if (row < 0) row = ends.push(0) - 1;
      ends[row] = m.x + m.half;
      rows[m.i] = row;
    });
  return rows;
}
