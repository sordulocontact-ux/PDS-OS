// The Planche of the Brief de sortie (lib/marketing/planche/): its scale,
// the day under a point, the zoom anchored on a day, the stacking of a busy
// week, the eight types. Node runs the TypeScript files as is:
//   pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  BOARD_PAD,
  dayAt,
  geometry,
  markerRows,
  axisDragPx,
  defaultPx,
  fromForDay,
  isDefaultView,
  planRange,
  scrollFor,
  stepDay,
  ticks,
  xOf,
  zoomAround,
  ZOOM_MAX,
  ZOOM_MIN,
} from "../lib/ui/planche/scale.ts";
import { stackRows } from "../lib/ui/planche/stack.ts";
import {
  actionTypeOf,
  PLANCHE_TYPES,
  plancheTypeOf,
  storedType,
  typeFamily,
} from "../lib/marketing/planche/types.ts";

test("the plan covers five weeks before J and one after, with room around", () => {
  assert.deepEqual(planRange([]), { min: -38, max: 12 });
  assert.deepEqual(planRange([-60, 20]), { min: -63, max: 25 });
});

test("the normal view fits the plan, within readable bounds", () => {
  const g = geometry([-28, -7, 0], 800, null, null);
  assert.equal(g.px, 16);
  assert.equal(g.mode, "normal");
  assert.equal(g.width, 800 + BOARD_PAD * 2);
  // A narrow frame: never under 14 px a day, the frame scrolls.
  assert.equal(geometry([], 390, null, null).px, 14);
});

test("the view it opens on, and the scale's bounds", () => {
  assert.equal(defaultPx(16), 16);
  assert.equal(defaultPx(4), 14);
  assert.equal(defaultPx(40), 24);
  assert.equal(geometry([], 800, 2, null).px, ZOOM_MIN);
  assert.equal(geometry([], 800, 200, null).px, ZOOM_MAX);
  assert.ok(isDefaultView(16, 16));
  assert.ok(!isDefaultView(30, 16));
});

test("a drag on the axis: to the right enlarges, to the left shrinks, within bounds", () => {
  assert.ok(axisDragPx(16, 80) > 16);
  assert.ok(axisDragPx(16, -80) < 16);
  assert.equal(axisDragPx(16, 0), 16);
  assert.equal(axisDragPx(16, 5000), ZOOM_MAX);
  assert.equal(axisDragPx(16, -5000), ZOOM_MIN);
  // Continuous: two half drags make one whole.
  assert.ok(
    Math.abs(axisDragPx(axisDragPx(16, 60), 60) - axisDragPx(16, 120)) < 1e-9,
  );
});

test("the day pressed on the axis stays under the pointer as the scale changes", () => {
  for (const [px, at] of [
    [44, 300],
    [30, 700],
    [20, 500],
  ]) {
    const day = -12.4;
    const g = geometry([], 800, px, fromForDay(px, day, at));
    const scroll = scrollFor(g, day, at);
    const under = (at + scroll - BOARD_PAD) / g.px + g.min;
    assert.ok(Math.abs(under - day) < 0.05, `${px} ${at}: ${under}`);
  }
});

test("each scale draws its cards and graduations its own way", () => {
  const large = geometry([], 800, 8, null);
  assert.equal(large.mode, "compact");
  assert.equal(large.anchor, 16);
  assert.ok(ticks(large).every((j) => j % 14 === 0));
  const close = geometry([], 800, 44, null);
  assert.equal(close.mode, "close");
  assert.equal(close.anchor, close.cardWidth / 2);
  const t = ticks(close);
  assert.equal(t[1] - t[0], 1);
  // Narrower days: one label in two, so they never touch.
  const tight = ticks({ ...close, px: 32 });
  assert.ok(tight.filter((j) => j !== 0).every((j) => j % 2 === 0));
  assert.ok(ticks(geometry([], 800, null, null)).includes(0));
});

test("zoomed out past the plan, the frame shows more days, J kept in it", () => {
  const g = geometry([], 800, 8, null);
  assert.ok(g.max - g.min >= 99);
  assert.ok(g.min <= -38 && g.max >= 12);
});

test("the day under a point snaps to a whole day, off the edges", () => {
  const g = geometry([], 800, null, null);
  assert.equal(dayAt(xOf(-12, g), g), -12);
  assert.equal(dayAt(xOf(-12, g) + g.px * 0.4, g), -12);
  assert.equal(dayAt(xOf(-12, g) + g.px * 0.6, g), -11);
  assert.equal(dayAt(-500, g), Math.ceil(g.min) + 1);
  assert.equal(dayAt(99999, g), Math.floor(g.max) - 1);
});

test("a pinch keeps the day under the pointer where it was", () => {
  const g = geometry([], 800, null, null);
  const frame = { width: 832, scroll: 0 };
  const pointer = 300;
  const before = (pointer + frame.scroll - BOARD_PAD) / g.px + g.min;
  const z = zoomAround(g, g.px * 3, frame, pointer);
  const next = geometry([], 800, z.px, z.from);
  const scroll = scrollFor(next, z.day, z.at);
  const after = (pointer + scroll - BOARD_PAD) / next.px + next.min;
  assert.ok(Math.abs(after - before) < 0.05, `${before} → ${after}`);
});

test("without a pointer, the zoom keeps J at three quarters of the frame", () => {
  const g = geometry([], 800, null, null);
  const z = zoomAround(g, 44, { width: 832, scroll: 0 }, null);
  assert.equal(z.day, 0);
  assert.equal(z.at, 832 * 0.75);
});

test("the keyboard moves a day, a week with Maj, never past the bounds", () => {
  const b = { min: -365, max: 365 };
  assert.equal(stepDay(-12, 1, false, b), -11);
  assert.equal(stepDay(-12, -1, true, b), -19);
  assert.equal(stepDay(-363, -1, true, b), -365);
});

test("a busy week stacks its cards without covering one another", () => {
  const cards = [
    { key: "teaser", left: 100 },
    { key: "capsule", left: 140 },
    { key: "radio", left: 160 },
    { key: "live", left: 180 },
    { key: "visuels", left: 180 },
    { key: "clip", left: 400 },
  ];
  const { rows, count } = stackRows(cards, 124);
  assert.equal(count, 5);
  assert.equal(rows.get("clip"), 0);
  for (const a of cards)
    for (const b of cards)
      if (a !== b && rows.get(a.key) === rows.get(b.key))
        assert.ok(Math.abs(a.left - b.left) >= 124 + 6, `${a.key} / ${b.key}`);
  assert.equal(stackRows([], 124).count, 1);
});

test("the eight types: a content is a clip, a social content or a visual", () => {
  assert.equal(PLANCHE_TYPES.length, 8);
  assert.deepEqual(
    PLANCHE_TYPES.filter((t) => typeFamily(t) === "content"),
    ["clip", "social", "visual"],
  );
  for (const t of PLANCHE_TYPES)
    assert.equal(plancheTypeOf(actionTypeOf(t)), t);
  assert.equal(plancheTypeOf("short"), "social");
  assert.equal(plancheTypeOf("cover"), "visual");
  assert.equal(plancheTypeOf("pitch"), "playlist");
  assert.equal(storedType("press"), "press");
  assert.equal(storedType("video"), null);
  assert.equal(storedType(null), null);
});

test("the view in the address: ?vue=liste or ?vue=planning, else the default", async () => {
  const { boardViewOf, viewParam } = await import("../lib/ui/planche/view.ts");
  assert.equal(boardViewOf("liste"), "list");
  assert.equal(boardViewOf("planning"), "planning");
  assert.equal(boardViewOf(["liste"]), "list");
  assert.equal(boardViewOf(undefined), null);
  assert.equal(boardViewOf("tableau"), null);
  assert.equal(viewParam("list"), "liste");
});

test("names above the lanes never cover each other", () => {
  const at = (x) => ({ x, label: "Sortie · 05/02" });
  assert.deepEqual(markerRows([at(100), at(110), at(120)]), [0, 1, 2]);
  assert.deepEqual(markerRows([at(100), at(400)]), [0, 0]);
});

test("the axis runs on until the last card starting on its day fits", () => {
  const cards = { width: 188, row: 56, lastStart: 30 };
  const g = geometry([-7, 30], 1000, null, null, false, cards);
  assert.ok(xOf(30, g) + 188 <= g.width);
});
