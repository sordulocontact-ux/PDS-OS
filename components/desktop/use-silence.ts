"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { DESKTOP_EVENTS, listen, type Level } from "@/lib/desktop/bridge";

/** No sound for this long: « Toujours là ? » (as Notion, Sacha 03/12/2026). */
export const SILENCE_MS = 10 * 60 * 1000;
// Under this level (0 to 1, as the app sends it) the meeting is silent: the
// meter's noise gate, room noise stays a dot.
const SILENT_BELOW = 0.04;
const CHECK_MS = 5000;

/**
 * Whether a recording has heard nothing for SILENCE_MS: a meeting left
 * recording after everyone left. Counts only while `active` (recording, not
 * paused); `dismiss` (« Je suis là ») starts the count again.
 */
export function useSilence(active: boolean) {
  const [silent, setSilent] = useState(false);
  const heardAt = useRef(0);

  useEffect(() => {
    if (!active) return;
    heardAt.current = Date.now();
    const off = listen<Level>(DESKTOP_EVENTS.level, ({ level }) => {
      if (level >= SILENT_BELOW) heardAt.current = Date.now();
    });
    const timer = setInterval(() => {
      setSilent(Date.now() - heardAt.current >= SILENCE_MS);
    }, CHECK_MS);
    return () => {
      off();
      clearInterval(timer);
    };
  }, [active]);

  const dismiss = useCallback(() => {
    heardAt.current = Date.now();
    setSilent(false);
  }, []);

  return { silent: active && silent, dismiss };
}
