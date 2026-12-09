"use client";

import { useEffect, useRef } from "react";

import { useAudioMeter } from "@/components/ui/use-audio-meter";
import { DESKTOP_EVENTS, listen, type Level } from "@/lib/desktop/bridge";

/**
 * Drives an `AudioMeter` from the level the Mac app sends during a recording
 * or a dictation (about every 90 ms): the last level is pushed on every
 * animation frame, so the waveform glides as the browser recorder's does.
 */
export function useAppLevel(active: boolean) {
  const { ref, push } = useAudioMeter();
  const last = useRef(0);

  useEffect(() => {
    if (!active) return;
    const off = listen<Level>(DESKTOP_EVENTS.level, ({ level }) => {
      last.current = level;
    });
    let frame = requestAnimationFrame(function tick() {
      push(last.current);
      frame = requestAnimationFrame(tick);
    });
    return () => {
      off();
      cancelAnimationFrame(frame);
      last.current = 0;
    };
  }, [active, push]);

  return ref;
}
