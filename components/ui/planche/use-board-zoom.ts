"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { flushSync } from "react-dom";

import {
  axisDragPx,
  type BoardCards,
  BOARD_PAD,
  fromForDay,
  geometry,
  isDefaultView,
  scrollFor,
  zoomAround,
  type Geometry,
} from "@/lib/ui/planche/scale";

const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A change of scale from a control or the keyboard: a short View
 * Transition when the browser has it and motion is welcome; never for a
 * pinch, which follows the fingers. */
function smoothly(update: () => void) {
  if (
    typeof document === "undefined" ||
    !document.startViewTransition ||
    reduced()
  )
    return update();
  document.startViewTransition(() => flushSync(update));
}

/**
 * The scale of the Planche: a drag on the axis of the days (Sacha
 * 04/12/2026, the three levels' control removed) — to the right enlarges,
 * to the left shrinks, the day pressed staying under the pointer; a
 * double-click on it, « Ajuster » or 0 bring back the view it opened on —,
 * the trackpad pinch (`wheel` with Ctrl, Safari's gestures) and two fingers
 * on a phone, anchored on the day under the pointer and acting on the board
 * only; + / − / 0 on the focused board. The frame scrolls sideways, never the
 * page.
 */
export function useBoardZoom(
  offsets: number[],
  wide = false,
  cards?: BoardCards,
) {
  const frame = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(0);
  const [scale, setScale] = useState<{
    px: number | null;
    from: number | null;
  }>({
    px: null,
    from: null,
  });
  const keep = useRef<{ day: number; at: number } | null>(null);
  const label = cards?.label ?? 0;
  const geo: Geometry = {
    ...geometry(
      offsets,
      (inner || 800) - label,
      scale.px,
      scale.from,
      wide,
      cards,
    ),
    label,
  };
  const geoRef = useRef<Geometry>(geo);
  useLayoutEffect(() => {
    geoRef.current = geo;
  });

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const read = () => setInner(Math.max(0, el.clientWidth - BOARD_PAD * 2));
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Once the new drawing is laid out, the anchored day comes back under its
  // point.
  // On a narrow frame (a phone), the frieze opens with J in sight, at three
  // quarters of the frame: what precedes the release shows.
  const opened = useRef(false);
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el || opened.current || inner === 0) return;
    opened.current = true;
    if (geo.width + label > el.clientWidth)
      el.scrollLeft = scrollFor(geo, 0, (el.clientWidth - label) * 0.75);
  });

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el || !keep.current) return;
    el.scrollLeft = scrollFor(geo, keep.current.day, keep.current.at);
    keep.current = null;
  });

  const zoomTo = useCallback((px: number, clientX: number | null) => {
    const el = frame.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const z = zoomAround(
      geoRef.current,
      px,
      { width: rect.width - label, scroll: el.scrollLeft },
      clientX === null ? null : clientX - rect.left - label,
    );
    keep.current = { day: z.day, at: z.at };
    setScale({ px: z.px, from: z.from });
  }, [label]);

  /** Back to the view the board opened on (« Ajuster », double-click, 0). */
  const fit = useCallback(
    () =>
      smoothly(() => {
        keep.current = {
          day: 0,
          at: ((frame.current?.clientWidth ?? 0) - label) * 0.75,
        };
        setScale({ px: null, from: null });
      }),
    [label],
  );

  // A drag on the axis: the day pressed, the scale then, and whether the
  // pointer moved yet (a plain click does nothing).
  const axis = useRef<{
    x: number;
    day: number;
    px: number;
    moved: boolean;
  } | null>(null);
  const onAxisDown = (e: ReactPointerEvent<HTMLElement>) => {
    const el = frame.current;
    if (!el || (e.pointerType === "mouse" && e.button !== 0)) return;
    const rect = el.getBoundingClientRect();
    const g = geoRef.current;
    axis.current = {
      x: e.clientX,
      day:
        (e.clientX - rect.left - label + el.scrollLeft - BOARD_PAD) / g.px +
        g.min,
      px: g.px,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onAxisMove = (e: ReactPointerEvent<HTMLElement>) => {
    const a = axis.current;
    const el = frame.current;
    if (!a || !el) return;
    const dx = e.clientX - a.x;
    if (!a.moved && Math.abs(dx) < 3) return;
    a.moved = true;
    const px = axisDragPx(a.px, dx);
    const at = e.clientX - el.getBoundingClientRect().left - label;
    keep.current = { day: a.day, at };
    setScale({ px, from: fromForDay(px, a.day, at) });
  };
  const onAxisUp = (e: ReactPointerEvent<HTMLElement>) => {
    axis.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const axisHandlers = {
    onPointerDown: onAxisDown,
    onPointerMove: onAxisMove,
    onPointerUp: onAxisUp,
    onPointerCancel: onAxisUp,
    onDoubleClick: fit,
  };

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    // Chrome and Firefox send the trackpad pinch as `wheel` with Ctrl.
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      zoomTo(geoRef.current.px * Math.exp(-e.deltaY * 0.01), e.clientX);
    };
    // Safari: gesturestart / gesturechange (not in the DOM's types).
    let start: { px: number; x: number } | null = null;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      start = { px: geoRef.current.px, x: (e as MouseEvent).clientX };
    };
    const onGestureChange = (e: Event) => {
      if (!start) return;
      e.preventDefault();
      zoomTo(start.px * (e as Event & { scale: number }).scale, start.x);
    };
    const onGestureEnd = () => {
      start = null;
    };
    // A phone: two fingers on the board (it keeps its own scrolling).
    const touches = new Map<number, { x: number; y: number }>();
    let pinch: { d: number; px: number; x: number } | null = null;
    const spread = () => {
      const [a, b] = [...touches.values()];
      return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2 };
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2) pinch = { ...spread(), px: geoRef.current.px };
    };
    const onMove = (e: PointerEvent) => {
      if (!touches.has(e.pointerId)) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && touches.size === 2) {
        const now = spread();
        if (now.d > 10) zoomTo((pinch.px * now.d) / pinch.d, pinch.x);
      }
    };
    const onUp = (e: PointerEvent) => {
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = null;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", onGestureStart);
    el.addEventListener("gesturechange", onGestureChange);
    el.addEventListener("gestureend", onGestureEnd);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", onGestureStart);
      el.removeEventListener("gesturechange", onGestureChange);
      el.removeEventListener("gestureend", onGestureEnd);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [zoomTo]);

  /** + / − / 0 on the board itself (never a global shortcut). */
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (!["+", "=", "-", "0"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "0") return fit();
    smoothly(() =>
      zoomTo(geoRef.current.px * (e.key === "-" ? 1 / 1.4 : 1.4), null),
    );
  };

  return {
    frame,
    geo,
    fit,
    // Not the view the board opened on: « Ajuster » shows.
    zoomed: scale.px !== null && !isDefaultView(geo.px, geo.fit),
    onKeyDown,
    axisHandlers,
  };
}
