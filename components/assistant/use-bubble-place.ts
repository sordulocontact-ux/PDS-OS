"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

// PO's bubble (30/11/2026): 48 px, 16 px from the screen's edges.
export const BUBBLE_SIZE = 48;
export const BUBBLE_EDGE = 16;
// Under this distance a press is a click, not a drag.
const DRAG_START = 4;
// How far a throw carries the bubble (ms of its release speed), as on iOS.
const THROW_MS = 150;
// A flick carries it 300 px at most.
const MAX_SPEED = 2;
// Past the screen's edges the bubble resists.
const RUBBER = 40;
const KEY = "pds:po-bubble";

/** Where the bubble rests: against the left or right edge, `t` from the
 * top (0) to the bottom (1) of the room it has. A reader's preference of
 * the screen, kept in this browser (not business data, CLAUDE.md rule 7). */
export type BubblePlace = { side: "left" | "right"; t: number };
const HOME: BubblePlace = { side: "right", t: 1 };

type Point = { x: number; y: number };
type Viewport = { w: number; h: number };

function readPlace(): BubblePlace {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (
      (raw?.side === "left" || raw?.side === "right") &&
      typeof raw.t === "number"
    )
      return { side: raw.side, t: Math.min(1, Math.max(0, raw.t)) };
  } catch {
    // Storage refused (private window): the bubble starts at home.
  }
  return HOME;
}

function savePlace(place: BubblePlace) {
  try {
    localStorage.setItem(KEY, JSON.stringify(place));
  } catch {
    // Not kept: it goes back home on the next visit.
  }
}

function bounds(vp: Viewport) {
  return {
    minX: BUBBLE_EDGE,
    maxX: vp.w - BUBBLE_SIZE - BUBBLE_EDGE,
    minY: BUBBLE_EDGE,
    maxY: Math.max(BUBBLE_EDGE, vp.h - BUBBLE_SIZE - BUBBLE_EDGE),
  };
}

function pointOf(place: BubblePlace, vp: Viewport): Point {
  const b = bounds(vp);
  return {
    x: place.side === "left" ? b.minX : b.maxX,
    y: b.minY + place.t * (b.maxY - b.minY),
  };
}

// The screen's size as a string, so the store's snapshot stays equal
// between two reads.
function subscribeViewport(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const viewportKey = () =>
  `${document.documentElement.clientWidth}x${document.documentElement.clientHeight}`;
function viewportOf(key: string | null): Viewport | null {
  if (!key) return null;
  const [w, h] = key.split("x").map(Number);
  return { w, h };
}

const rubber = (value: number, min: number, max: number) =>
  value < min
    ? min - (min - value) / (1 + (min - value) / RUBBER)
    : value > max
      ? max + (value - max) / (1 + (value - max) / RUBBER)
      : value;

/**
 * The bubble's place and its drag: free while held, then thrown to the
 * nearest side edge, at the height where it lands (chat heads). The release
 * speed carries it, so a flick is enough. `null` until mounted: the screen's
 * size and the stored place are only known in the browser.
 */
export function useBubblePlace() {
  const size = useSyncExternalStore(subscribeViewport, viewportKey, () => null);
  const vp = useMemo(() => viewportOf(size), [size]);
  // Read once in the browser; nothing shows before (`vp` is null while
  // hydrating), so the server's markup never differs.
  const [place, setPlace] = useState<BubblePlace>(() =>
    typeof window === "undefined" ? HOME : readPlace(),
  );
  const [held, setHeld] = useState<Point | null>(null);
  const press = useRef<{
    start: Point;
    origin: Point;
    moved: boolean;
    samples: { x: number; y: number; t: number }[];
  } | null>(null);
  // The click that ends a drag opens nothing.
  const dragged = useRef(false);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || !vp) return;
      const origin = pointOf(place, vp);
      press.current = {
        start: { x: event.clientX, y: event.clientY },
        origin,
        moved: false,
        samples: [],
      };
      dragged.current = false;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [place, vp],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const p = press.current;
      if (!p || !vp) return;
      const dx = event.clientX - p.start.x;
      const dy = event.clientY - p.start.y;
      if (!p.moved && Math.hypot(dx, dy) < DRAG_START) return;
      p.moved = true;
      const b = bounds(vp);
      const point = {
        x: rubber(p.origin.x + dx, b.minX, b.maxX),
        y: rubber(p.origin.y + dy, b.minY, b.maxY),
      };
      const now = performance.now();
      p.samples = [...p.samples, { ...point, t: now }].filter(
        (s) => now - s.t < 80,
      );
      setHeld(point);
    },
    [vp],
  );

  const release = useCallback(() => {
    const p = press.current;
    press.current = null;
    if (!p?.moved || !vp || !held) return setHeld(null);
    dragged.current = true;
    const first = p.samples[0];
    const last = p.samples.at(-1);
    const dt = first && last ? Math.max(1, last.t - first.t) : 1;
    const speed = (d: number) =>
      Math.max(-MAX_SPEED, Math.min(MAX_SPEED, d / dt));
    const vx = first && last ? speed(last.x - first.x) : 0;
    const vy = first && last ? speed(last.y - first.y) : 0;
    const b = bounds(vp);
    const x = held.x + vx * THROW_MS;
    const y = Math.min(b.maxY, Math.max(b.minY, held.y + vy * THROW_MS));
    const next: BubblePlace = {
      side: x + BUBBLE_SIZE / 2 < vp.w / 2 ? "left" : "right",
      t: b.maxY > b.minY ? (y - b.minY) / (b.maxY - b.minY) : 1,
    };
    setPlace(next);
    savePlace(next);
    setHeld(null);
  }, [held, vp]);

  /** True once for the click that ends a drag: it must open nothing. */
  const endedDrag = useCallback(() => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  }, []);

  return {
    point: vp ? (held ?? pointOf(place, vp)) : null,
    /** Where it rests (or will, once released). */
    rest: vp ? pointOf(place, vp) : null,
    place,
    viewport: vp,
    dragging: held !== null,
    endedDrag,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
    },
  };
}
