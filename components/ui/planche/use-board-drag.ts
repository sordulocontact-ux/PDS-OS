"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import {
  dayAt,
  OFFSET_BOUNDS,
  xOf,
  type Geometry,
} from "@/lib/ui/planche/scale";

import type { BoardItem, BoardMove } from "./model";
import { anchorOf } from "./spans";

export type DragState = {
  key: string;
  // The ghost's top-left corner, in the viewport, and its width.
  left: number;
  top: number;
  width: number;
  // Where it would land.
  target: BoardMove | null;
};

/**
 * Glisser une action (proto « Planche 2 »), with the pointer's own events
 * (no library): mouse and pen only — on a touch screen the board scrolls and
 * the panel moves an action. Past 5 px the card lifts, a ghost follows the
 * pointer and snaps to the day under it in the lane under it, or to « À
 * dater »; on release `onDrop` is called once, and the click that follows
 * is swallowed. A card snaps by its point on its day (a deadline by its
 * right edge, a launch and a period by their left one: spans.ts); a period
 * moves as a block, its length kept.
 */
export function useBoardDrag({
  enabled,
  frame,
  tray,
  geo,
  keepLane = false,
  onDrop,
}: {
  enabled: boolean;
  frame: RefObject<HTMLDivElement | null>;
  tray: RefObject<HTMLDivElement | null>;
  geo: Geometry;
  // The card lands in its own lane, whichever is under the pointer.
  keepLane?: boolean;
  onDrop: (item: BoardItem, to: BoardMove) => void;
}) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const start = useRef<{
    item: BoardItem;
    x: number;
    y: number;
    dx: number;
    dy: number;
    width: number;
    // A flipped deadline stands on its day by its left edge.
    flipped: boolean;
    // A period dated before: its length, kept as it moves.
    length: number | null;
    on: boolean;
  } | null>(null);
  const last = useRef<DragState | null>(null);
  const swallow = useRef(false);
  const geoRef = useRef(geo);
  const dropRef = useRef(onDrop);
  useLayoutEffect(() => {
    geoRef.current = geo;
    dropRef.current = onDrop;
  });

  useEffect(() => {
    const inside = (el: Element | null, x: number, y: number, pad = 0) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return (
        x >= r.left - pad &&
        x <= r.right + pad &&
        y >= r.top - pad &&
        y <= r.bottom + pad
      );
    };
    // Where the ghost would land for a pointer at (x, y).
    const place = (x: number, y: number) => {
      const s = start.current;
      if (!s) return;
      const g = geoRef.current;
      const anchor = s.flipped ? 0 : anchorOf(s.item, g);
      let left = x - s.dx;
      const top = y - s.dy;
      let target: BoardMove | null = null;
      if (inside(tray.current, x, y, 8)) target = { lane: "", offset: null };
      else if (inside(frame.current, x, y)) {
        const lane = [
          ...(frame.current?.querySelectorAll<HTMLElement>("[data-lane]") ??
            []),
        ].find((l) => {
          const r = l.getBoundingClientRect();
          return y >= r.top && y < r.bottom;
        });
        const track = lane?.querySelector<HTMLElement>("[data-track]");
        if (lane && track) {
          const trackLeft = track.getBoundingClientRect().left;
          const day = dayAt(left + anchor - trackLeft, g);
          target = {
            lane: keepLane ? s.item.lane : (lane.dataset.lane ?? ""),
            offset: day,
            ...(s.length !== null && {
              end: Math.min(OFFSET_BOUNDS.max, day + s.length),
            }),
          };
          left = trackLeft + xOf(day, g) - anchor;
        }
      }
      // A period keeps its own length; any other card the scale's width.
      const width = s.item.timing === "period" ? s.width : g.cardWidth;
      last.current = { key: s.item.key, left, top, width, target };
      setDrag(last.current);
    };
    // Against an edge of the frame, the frieze scrolls under the card (the
    // nearer the edge, the faster, 12 px a frame at most); the day under it
    // is computed again at each step.
    let pointer: { x: number; y: number } | null = null;
    let raf = 0;
    const EDGE = 48;
    const tick = () => {
      raf = 0;
      const el = frame.current;
      if (!el || !pointer || !start.current?.on) return;
      const r = el.getBoundingClientRect();
      if (pointer.y < r.top || pointer.y > r.bottom) return;
      const left = r.left + (geoRef.current.label ?? 0);
      const depth =
        pointer.x < left + EDGE
          ? -(left + EDGE - pointer.x)
          : pointer.x > r.right - EDGE
            ? pointer.x - (r.right - EDGE)
            : 0;
      if (depth === 0) return;
      const before = el.scrollLeft;
      el.scrollLeft +=
        Math.sign(depth) *
        Math.min(12, Math.ceil((Math.abs(depth) / EDGE) * 12));
      if (el.scrollLeft === before) return;
      place(pointer.x, pointer.y);
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const s = start.current;
      if (!s) return;
      if (!s.on) {
        if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 5) return;
        s.on = true;
        document.body.dataset.boardDragging = "";
      }
      pointer = { x: e.clientX, y: e.clientY };
      place(e.clientX, e.clientY);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onUp = () => {
      const s = start.current;
      start.current = null;
      pointer = null;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (!s?.on) return;
      delete document.body.dataset.boardDragging;
      swallow.current = true;
      setTimeout(() => {
        swallow.current = false;
      }, 0);
      const target = last.current?.target;
      last.current = null;
      setDrag(null);
      if (!target) return;
      // « À dater » keeps its lane (« Pour »), and a period loses its end.
      const to: BoardMove =
        target.offset === null
          ? { lane: s.item.lane, offset: null, end: null }
          : target;
      if (to.lane !== s.item.lane || to.offset !== s.item.offset)
        dropRef.current(s.item, to);
    };
    // Échap during a drag: the card stays where it was.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !start.current?.on) return;
      e.preventDefault();
      start.current = null;
      pointer = null;
      last.current = null;
      delete document.body.dataset.boardDragging;
      setDrag(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [frame, tray, keepLane]);

  /** On a movable card's pointerdown. */
  const begin = (item: BoardItem, e: ReactPointerEvent<HTMLElement>) => {
    if (
      !enabled ||
      !item.movable ||
      e.pointerType === "touch" ||
      e.button !== 0
    )
      return;
    const r = e.currentTarget.getBoundingClientRect();
    start.current = {
      item,
      x: e.clientX,
      y: e.clientY,
      dx: e.clientX - r.left,
      dy: e.clientY - r.top,
      width: r.width,
      flipped: e.currentTarget.dataset.flipped !== undefined,
      length:
        item.timing === "period" && item.offset !== null && item.end != null
          ? item.end - item.offset
          : null,
      on: false,
    };
  };

  /** True once, for the click that ends a drag. */
  const swallowClick = () => swallow.current;

  return { drag, begin, swallowClick };
}
