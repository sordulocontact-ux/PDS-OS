"use client";

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { toast } from "@/components/ui/toast";
import { moveToDay } from "@/lib/finance/move-day-actions";
import type { PlanningDay, PlanningMove } from "@/lib/finance/planning";

// How far the pointer goes before a press becomes a drag (px): under it, the
// press stays a click, which opens the move's record.
const THRESHOLD = 5;
// The ghost under the pointer: a copy of the pill, in a box as wide as its
// day (`@container/cell`: the name shows as in the cell), above everything,
// never hit by `elementFromPoint`.
const GHOST =
  "@container/cell pointer-events-none fixed top-0 left-0 z-50 opacity-90 shadow-elevation-2 rounded-sm";

type Moved = { key: string; from: string; to: string };

/** The days with a move taken from one day to another, its amount with it;
 * the balances wait for the page read again. */
function relocate(days: PlanningDay[], { key, from, to }: Moved) {
  const move = days
    .find((d) => d.day === from)
    ?.moves.find((m) => m.key === key);
  if (!move) return days;
  const shift = (d: PlanningDay, moves: PlanningMove[], sign: 1 | -1) => ({
    ...d,
    moves,
    inCents: d.inCents + (move.direction === "in" ? sign * move.cents : 0),
    outCents: d.outCents + (move.direction === "out" ? sign * move.cents : 0),
  });
  return days.map((d) =>
    d.day === from
      ? shift(
          d,
          d.moves.filter((m) => m.key !== key),
          -1,
        )
      : d.day === to
        ? shift(
            d,
            [...d.moves, { ...move, dueOn: null, balanceCents: null }],
            1,
          )
        : d,
  );
}

/** The day of the grid under a point (its cell's `data-day`). */
function dayAt(x: number, y: number): string | null {
  const hit = document.elementFromPoint(x, y);
  return hit?.closest<HTMLElement>("[data-day]")?.dataset.day ?? null;
}

/** Swallows the click the browser sends after a drag ends on its pill or
 * its day: a drop never opens a record. */
function swallowNextClick() {
  const swallow = (e: MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };
  window.addEventListener("click", swallow, { capture: true, once: true });
  setTimeout(() => window.removeEventListener("click", swallow, true), 0);
}

export type PlanningDrag = ReturnType<typeof usePlanningDrag>;

/**
 * Glisser pour déplacer (Ibé, 30/11/2026), with pointer events, not HTML's
 * drag and drop: the Mac app's WKWebView never carried a pill's drag to its
 * `drop` (docs/BUGS.md, 16/12/2026). A movable pill (`PlanningMove.movable`)
 * pressed and moved past 5 px follows the pointer as a ghost; the day under
 * it (`data-day` of the grid), from today on, is lit. On release the move
 * shows on its new day at once, `moveToDay` writes it, and a refusal puts it
 * back with a toast. A press that does not move stays a click (the move's
 * record opens); Escape cancels. Mouse and pen only: a finger scrolls (the
 * grid is never shown on a phone). `enabled`: who writes Finance; else
 * nothing moves. The keyboard's way is « Changer la date » in the record.
 */
export function usePlanningDrag({
  days,
  today,
  enabled,
}: {
  days: PlanningDay[];
  today: string;
  enabled: boolean;
}) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [, startMove] = useTransition();
  const [shown, move] = useOptimistic(days, relocate);
  // Ends the press in progress (its listeners, its ghost), if any.
  const end = useRef<(() => void) | null>(null);
  useEffect(() => () => end.current?.(), []);

  const drop = (taken: PlanningMove, from: string, day: string) => {
    const { target } = taken;
    if (target.kind === "link") return;
    startMove(async () => {
      move({ key: taken.key, from, to: day });
      const result = await moveToDay({ kind: target.kind, id: target.id, day });
      if (!result.ok) toast.error(result.error);
    });
  };

  const press = (m: PlanningMove, from: string, e: ReactPointerEvent) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    end.current?.();
    const pill = e.currentTarget as HTMLElement;
    const start = { x: e.clientX, y: e.clientY };
    const offset = (() => {
      const r = pill.getBoundingClientRect();
      return { x: start.x - r.left, y: start.y - r.top, width: r.width };
    })();
    const cellWidth =
      pill.closest<HTMLElement>("[data-day]")?.getBoundingClientRect().width ??
      offset.width;
    let ghost: HTMLElement | null = null;
    let target: string | null = null;
    const fits = (day: string | null): day is string =>
      day !== null && day !== from && day >= today;

    const place = (x: number, y: number) => {
      if (ghost)
        ghost.style.transform = `translate(${x - offset.x}px, ${y - offset.y}px)`;
    };
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!ghost) {
        if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < THRESHOLD)
          return;
        // The press becomes a drag.
        ghost = document.createElement("div");
        ghost.className = GHOST;
        ghost.style.width = `${cellWidth}px`;
        const copy = pill.cloneNode(true) as HTMLElement;
        copy.removeAttribute("data-move");
        ghost.append(copy);
        document.body.append(ghost);
        setDragging(m.key);
      }
      ev.preventDefault();
      window.getSelection()?.removeAllRanges();
      place(ev.clientX, ev.clientY);
      const day = dayAt(ev.clientX, ev.clientY);
      const next = fits(day) ? day : null;
      if (next !== target) {
        target = next;
        setOver(next);
      }
    };
    const finish = (commit: boolean) => {
      const dragged = ghost !== null;
      const to = target;
      stop();
      if (!dragged) return;
      swallowNextClick();
      if (commit && to) drop(m, from, to);
    };
    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId === e.pointerId) finish(true);
    };
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId === e.pointerId) finish(false);
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape" || !ghost) return;
      ev.preventDefault();
      ev.stopPropagation();
      finish(false);
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("blur", onBlur);
      ghost?.remove();
      ghost = null;
      end.current = null;
      setDragging(null);
      setOver(null);
    };
    const onBlur = () => finish(false);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("blur", onBlur);
    end.current = stop;
  };

  /** What makes a pill of `day` draggable, when it may move. */
  const pill = (
    m: PlanningMove,
    day: string,
  ): (HTMLAttributes<HTMLElement> & { "data-movable"?: "" }) | undefined => {
    if (!enabled || !m.movable || m.target.kind === "link") return undefined;
    return {
      "data-movable": "",
      onPointerDown: (e) => press(m, day, e),
    };
  };

  return { days: shown, dragging, over, pill };
}
