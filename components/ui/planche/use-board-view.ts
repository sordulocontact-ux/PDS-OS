"use client";

import { useState, useSyncExternalStore } from "react";

import {
  VIEW_PARAM,
  viewParam,
  type BoardView,
} from "@/lib/ui/planche/view";

const NARROW = "(max-width: 639px)";

function subscribe(change: () => void) {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/**
 * The view of the rétroplanning: the one asked in the address, else the
 * screen's default (CSS shows it without a jump; `narrow` only says which
 * segment is pressed). Choosing writes ?vue= in the address without a
 * round trip (Next follows `history.replaceState`): a reload or a shared
 * link keeps it.
 */
export function useBoardView(initial: BoardView | null) {
  const [chosen, setChosen] = useState<BoardView | null>(initial);
  const narrow = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );
  const choose = (view: BoardView) => {
    setChosen(view);
    const url = new URL(window.location.href);
    url.searchParams.set(VIEW_PARAM, viewParam(view));
    window.history.replaceState(null, "", url);
  };
  return { chosen, narrow, choose };
}
