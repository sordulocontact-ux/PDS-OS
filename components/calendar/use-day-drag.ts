"use client";

import { useEffect, useRef, useState } from "react";

// Below this distance (px), a press is a click, not a drag.
const DRAG_THRESHOLD = 4;

type Subject = { id: string; day: string };
export type DayDrop = { id: string; day: string };

/**
 * Press and drag something to another day of a grid, as in the Calls' month
 * (Teams): the days are the elements carrying `data-day`, found under the
 * pointer; a day before `today` is never taken. The dragged thing is shown on
 * the day it would land on (`target`). Escape cancels. A drag ends with a
 * click on the thing: `consumeClick` says to open nothing. Mouse and pen
 * only: a finger scrolls, the phone has the item's own page.
 */
export function useDayDrag({
  today,
  onMove,
}: {
  today: string;
  onMove: (id: string, day: string) => void;
}) {
  const [target, setTarget] = useState<DayDrop | null>(null);
  const swallowClick = useRef(false);
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => () => cleanup.current(), []);

  const swallowNextClick = () => {
    swallowClick.current = true;
    setTimeout(() => {
      swallowClick.current = false;
    }, 0);
  };

  function press(subject: Subject, e: React.PointerEvent) {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const start = { x: e.clientX, y: e.clientY };
    let moved = false;
    let day = subject.day;

    const move = (m: PointerEvent) => {
      if (
        !moved &&
        Math.hypot(m.clientX - start.x, m.clientY - start.y) < DRAG_THRESHOLD
      )
        return;
      moved = true;
      const cell = document
        .elementFromPoint(m.clientX, m.clientY)
        ?.closest<HTMLElement>("[data-day]");
      const over = cell?.dataset.day;
      // A past day takes nothing: the thing stays on the last day it could.
      if (over && over >= today) day = over;
      setTarget({ id: subject.id, day });
    };
    const end = (commit: boolean) => {
      cleanup.current();
      setTarget(null);
      if (!moved) return;
      swallowNextClick();
      if (commit && day !== subject.day) onMove(subject.id, day);
    };
    const up = () => end(true);
    const cancel = () => end(false);
    const key = (k: KeyboardEvent) => {
      if (k.key !== "Escape") return;
      end(false);
      // The release that comes next must not open the item either.
      window.addEventListener("pointerup", swallowNextClick, { once: true });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    cleanup.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
    };
  }

  /** Whether a click follows a drag (then it opens nothing). */
  function consumeClick(): boolean {
    const swallowed = swallowClick.current;
    swallowClick.current = false;
    return swallowed;
  }

  return { target, press, consumeClick };
}
