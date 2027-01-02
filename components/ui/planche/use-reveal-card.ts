"use client";

import { useEffect, type RefObject } from "react";

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Room kept between the card and the frame's edge.
const MARGIN = 24;

/**
 * The card whose panel is open stays in sight (12/12/2026: the panel
 * opened at 1280 px narrowed the board and left the action and J outside):
 * when the card is chosen, when it moves (its days changed in the panel)
 * and when the frame changes width (the panel opening or closing), the
 * frieze scrolls sideways just enough to show it whole — its start when it
 * is wider than the frame. Only the frame scrolls, never the page.
 */
export function useRevealCard(
  frame: RefObject<HTMLDivElement | null>,
  id: string | null,
  // Changes when the card moves (its days), to follow it.
  position: string,
  // Covered at the left (the column of the lanes' names).
  inset = 0,
) {
  useEffect(() => {
    const el = frame.current;
    if (!el || !id) return;
    const reveal = () => {
      const card = el.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      // A card of « À dater » is outside the frame: nothing to scroll.
      if (!card || !el.contains(card)) return;
      const left = card.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft;
      const right = left + card.offsetWidth;
      const view = el.clientWidth;
      let to: number | null = null;
      if (right - left + inset + MARGIN * 2 > view || left < el.scrollLeft + inset + MARGIN)
        to = left - inset - MARGIN;
      else if (right > el.scrollLeft + view - MARGIN) to = right - view + MARGIN;
      if (to === null) return;
      el.scrollTo({ left: Math.max(0, to), behavior: reduced() ? "auto" : "smooth" });
    };
    let frameId = requestAnimationFrame(reveal);
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(reveal);
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [frame, id, position, inset]);
}
