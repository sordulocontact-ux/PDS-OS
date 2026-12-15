"use client";

import { useEffect, useRef, type RefObject } from "react";

// What a sticky top bar covers above a framed line: the phone's header
// (h-14) and a breath; on a computer the page's own margin.
const topOffset = () =>
  window.matchMedia("(min-width: 48rem)").matches ? 24 : 72;

/**
 * Keeps a brief's conversation framed (proto brief-questions, version 13):
 * the window scrolls (the app's shell has no scrolling container). After
 * every answer or change of state, once the panel has its height, the last
 * line of the thread comes just above the panel; at the end, the frame is
 * « Voici le Brief. » and the Brief read back, the « Envoyer à … » row
 * focused when it is in view with them (else the Brief, to read first).
 * Smooth, but never on opening the page nor with reduced motion. `framed`
 * false: the page opens at its top, the frame follows once it moves.
 */
export function useTalkFrame({
  thread,
  dock,
  ending,
  framed,
  key,
}: {
  thread: RefObject<HTMLElement | null>;
  dock: RefObject<HTMLElement | null>;
  ending: boolean;
  framed: boolean;
  key: string;
}) {
  const first = useRef(true);

  useEffect(() => {
    const initial = first.current;
    first.current = false;
    if (initial && !framed) return;
    const frame = () => {
      const t = thread.current;
      const d = dock.current;
      if (!t || !d) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const behavior: ScrollBehavior = initial || reduce ? "instant" : "smooth";
      const y = window.scrollY;
      const vh = window.innerHeight;
      if (ending) {
        const doc = t.querySelector<HTMLElement>("[data-talk-document]");
        if (!doc) return;
        const top = doc.getBoundingClientRect().top + y - topOffset();
        const bottom = d.getBoundingClientRect().bottom + y;
        window.scrollTo({ top: Math.max(0, top), behavior });
        const send = d.querySelector<HTMLElement>("button");
        (bottom - top <= vh && send ? send : doc).focus({
          preventScroll: true,
        });
        return;
      }
      // The panel's natural place is right under the thread: bring its
      // bottom to the bottom of the screen.
      const bottom = t.getBoundingClientRect().bottom + y + d.offsetHeight;
      window.scrollTo({ top: Math.max(0, bottom - vh), behavior });
    };
    // Two frames: the new answer painted, the panel at its new height.
    let second = 0;
    const firstFrame = requestAnimationFrame(() => {
      second = requestAnimationFrame(frame);
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(second);
    };
    // `key` sums up what moves the frame; the refs are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ending]);
}
