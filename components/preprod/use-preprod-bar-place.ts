"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

// The bar never leaves the screen: this much stays between it and an edge.
const EDGE = 8;
const KEY = "pds:preprod-bar";

/** How far the bar sits from its home (bottom centre), in pixels. A tester's
 * preference of the screen, kept in this browser (not business data,
 * CLAUDE.md rule 7). */
type Offset = { x: number; y: number };
type Box = { left: number; top: number; width: number; height: number };

// Kept here too, so the place holds for the visit when storage is refused.
let memory: string | null | undefined;
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function read(): string | null {
  if (memory !== undefined) return memory;
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function write(offset: Offset | null) {
  memory = offset ? JSON.stringify(offset) : null;
  try {
    if (memory) localStorage.setItem(KEY, memory);
    else localStorage.removeItem(KEY);
  } catch {
    // Private window: the place lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
}

function parse(raw: string | null): Offset | null {
  try {
    const value = JSON.parse(raw ?? "null");
    if (typeof value?.x === "number" && typeof value?.y === "number")
      return { x: value.x, y: value.y };
  } catch {
    // Unreadable: the bar starts at home.
  }
  return null;
}

/** `offset` kept inside the screen, for a bar whose home box is `home`. */
function fit(offset: Offset, home: Box): Offset {
  const { clientWidth, clientHeight } = document.documentElement;
  const within = (value: number, min: number, max: number) =>
    Math.round(Math.min(Math.max(min, max), Math.max(min, value)));
  return {
    x: within(
      offset.x,
      EDGE - home.left,
      clientWidth - EDGE - home.width - home.left,
    ),
    y: within(
      offset.y,
      EDGE - home.top,
      clientHeight - EDGE - home.height - home.top,
    ),
  };
}

function homeOf(element: HTMLElement, applied: Offset | null): Box {
  const rect = element.getBoundingClientRect();
  return {
    left: rect.left - (applied?.x ?? 0),
    top: rect.top - (applied?.y ?? 0),
    width: rect.width,
    height: rect.height,
  };
}

/**
 * Where the pre-production bar sits: dragged by its handle anywhere on the
 * screen, kept for the next visits, back home on a double click. `offset` is
 * null at home, so the server's markup never differs.
 */
export function usePreprodBarPlace() {
  const ref = useRef<HTMLDivElement>(null);
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const stored = useMemo(() => parse(raw), [raw]);
  const [held, setHeld] = useState<Offset | null>(null);
  const press = useRef<{ start: Offset; origin: Offset; home: Box } | null>(
    null,
  );

  // A smaller window must not leave the bar outside the screen.
  useEffect(() => {
    if (!stored) return;
    const refit = () => {
      if (!ref.current || press.current) return;
      const next = fit(stored, homeOf(ref.current, stored));
      if (next.x !== stored.x || next.y !== stored.y) write(next);
    };
    refit();
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, [stored]);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || !ref.current) return;
      press.current = {
        start: { x: event.clientX, y: event.clientY },
        origin: stored ?? { x: 0, y: 0 },
        home: homeOf(ref.current, stored),
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [stored],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      const p = press.current;
      if (!p) return;
      setHeld(
        fit(
          {
            x: p.origin.x + event.clientX - p.start.x,
            y: p.origin.y + event.clientY - p.start.y,
          },
          p.home,
        ),
      );
    },
    [],
  );

  const release = useCallback(() => {
    press.current = null;
    if (held) write(held);
    setHeld(null);
  }, [held]);

  return {
    ref,
    offset: held ?? stored,
    dragging: held !== null,
    handle: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
      onDoubleClick: () => write(null),
    },
  };
}
