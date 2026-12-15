"use client";

import { useEffect, type RefObject } from "react";

// The bars docked at the bottom of a phone's screen asking for the bubble's
// place, at the same time.
const hiding = new Set<object>();
const lifting = new Map<object, number>();

function apply() {
  const root = document.documentElement;
  if (hiding.size > 0) root.setAttribute("data-po-bubble-aside", "");
  else root.removeAttribute("data-po-bubble-aside");
  const lift = Math.max(0, ...lifting.values());
  if (lift > 0) root.style.setProperty("--po-bubble-lift", `${lift}px`);
  else root.style.removeProperty("--po-bubble-lift");
}

/**
 * PO's bubble beside a bar docked at the bottom of a phone's screen, only
 * while that bar is really on the screen (an IntersectionObserver on it):
 * `hide` for a brief's question panel or « Reprendre les questions » —
 * that bar is where one talks to PO, as on PO's own page —, `lift` for a
 * row of buttons that stays (the bubble sits above it, PO stays within
 * reach). Read by app/globals.css (`data-po-bubble-aside`,
 * `--po-bubble-lift`), below 40rem only; null: nothing asked.
 */
export function usePoBubbleAside(
  ref: RefObject<HTMLElement | null>,
  mode: "hide" | "lift" | null,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !mode) return;
    const token = {};
    const set = (shown: boolean) => {
      hiding.delete(token);
      lifting.delete(token);
      if (shown && mode === "hide") hiding.add(token);
      if (shown && mode === "lift") lifting.set(token, el.offsetHeight);
      apply();
    };
    const seen = new IntersectionObserver(([entry]) =>
      set(entry.isIntersecting),
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      hiding.delete(token);
      lifting.delete(token);
      apply();
    };
  }, [ref, mode]);
}
