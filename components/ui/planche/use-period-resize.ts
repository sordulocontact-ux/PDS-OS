"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { dayAt, type Geometry } from "@/lib/ui/planche/scale";

import type { BoardItem, BoardMove } from "./model";

/** A period being stretched: its days while the grip is held. */
export type Stretch = { key: string; offset: number; end: number };

/**
 * Étirer une période (Ibé 09/12/2026 : « une période qu'on peut étirer »)
 * by one of its grips, with the pointer's own events like the drag (mouse
 * and pen; on a touch screen its panel does it): past 3 px the end held
 * follows the day under the pointer, never past the other end; on release
 * `onDone` is called once with both ends, and the click that follows is
 * swallowed. Échap leaves it as it was. Never the only way: its panel,
 * and Alt + arrows on the card.
 */
export function usePeriodResize({
  geo,
  onDone,
}: {
  geo: Geometry;
  onDone: (item: BoardItem, to: BoardMove) => void;
}) {
  const [stretch, setStretch] = useState<Stretch | null>(null);
  const start = useRef<{
    item: BoardItem & { offset: number; end: number };
    edge: "start" | "end";
    track: HTMLElement;
    x: number;
    on: boolean;
  } | null>(null);
  const last = useRef<Stretch | null>(null);
  const swallow = useRef(false);
  const geoRef = useRef(geo);
  const doneRef = useRef(onDone);
  useLayoutEffect(() => {
    geoRef.current = geo;
    doneRef.current = onDone;
  });

  useEffect(() => {
    const stop = () => {
      start.current = null;
      last.current = null;
      delete document.body.dataset.boardDragging;
      setStretch(null);
    };
    const onMove = (e: PointerEvent) => {
      const s = start.current;
      if (!s) return;
      if (!s.on) {
        if (Math.abs(e.clientX - s.x) < 3) return;
        s.on = true;
        document.body.dataset.boardDragging = "";
      }
      const day = dayAt(
        e.clientX - s.track.getBoundingClientRect().left,
        geoRef.current,
      );
      last.current =
        s.edge === "start"
          ? { key: s.item.key, offset: Math.min(day, s.item.end), end: s.item.end }
          : { key: s.item.key, offset: s.item.offset, end: Math.max(day, s.item.offset) };
      setStretch(last.current);
    };
    const onUp = () => {
      const s = start.current;
      const to = last.current;
      if (!s?.on) {
        start.current = null;
        return;
      }
      swallow.current = true;
      setTimeout(() => {
        swallow.current = false;
      }, 0);
      stop();
      if (to && (to.offset !== s.item.offset || to.end !== s.item.end))
        doneRef.current(s.item, {
          lane: s.item.lane,
          offset: to.offset,
          end: to.end,
        });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !start.current?.on) return;
      e.preventDefault();
      stop();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  /** On a grip's pointerdown: the card's own drag does not start. */
  const begin = (
    item: BoardItem,
    edge: "start" | "end",
    e: ReactPointerEvent<HTMLElement>,
  ) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    if (item.offset === null || item.end == null) return;
    const track = e.currentTarget.closest<HTMLElement>("[data-track]");
    if (!track) return;
    e.stopPropagation();
    e.preventDefault();
    start.current = {
      item: { ...item, offset: item.offset, end: item.end },
      edge,
      track,
      x: e.clientX,
      on: false,
    };
  };

  /** True once, for the click that ends a stretch. */
  const swallowClick = () => swallow.current;

  return { stretch, begin, swallowClick };
}
