"use client";

import { useEffect, useRef, type RefObject } from "react";

import { TILE } from "@/components/ui/answer-tiles";

/**
 * A new screen in tiles (proto brief-questions, version 10): the page back
 * at its top, the page's head and the question in view (the window scrolls:
 * the app's shell has no scrolling container), smooth unless reduced
 * motion, never on opening the page; then, for a screen that is not a
 * question (which focuses itself), the focus on the tile chosen, else the
 * first tile, else the Brief read back's title — never scrolling. `framed`:
 * the focus is also placed on opening the page.
 */
export function useTilesFrame(
  root: RefObject<HTMLElement | null>,
  screen: string,
  framed: boolean,
) {
  const first = useRef(true);
  useEffect(() => {
    const initial = first.current;
    first.current = false;
    const el = root.current;
    if (!el || (initial && !framed)) return;
    const frame = requestAnimationFrame(() => {
      if (!initial && window.scrollY > 0) {
        const reduce = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
      }
      if (el.querySelector("[data-tiles-question]")) return;
      const target =
        el.querySelector<HTMLElement>(`[${TILE}][aria-pressed="true"]`) ??
        el.querySelector<HTMLElement>(`[${TILE}]`) ??
        el.querySelector<HTMLElement>("[data-talk-document]");
      target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [root, screen, framed]);
}
