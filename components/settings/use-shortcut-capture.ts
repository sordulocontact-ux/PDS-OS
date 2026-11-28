"use client";

import { useEffect, useRef, useState } from "react";

import {
  SEQUENCE_MS,
  pressedKey,
  pressedMod,
  type Shortcut,
} from "@/lib/shortcuts/definitions";

// Pressed alone, these wait for the key that goes with them.
const MODIFIERS = new Set(["Meta", "Control", "Alt", "Shift"]);

const LETTER_OR_DIGIT = /^[a-z0-9]$/;

/**
 * Listens for the keys of a new shortcut while `active`: taken before any
 * of the app's listeners (window, capture phase), so none of them answers.
 * ⌘ / Ctrl + a key is a shortcut at once; Space waits for a second Space; a
 * letter or digit waits `SEQUENCE_MS` for a second one (G then F), else it
 * stands alone. `onKeys` gets the shortcut, or null for a key that cannot
 * be one; Échap calls `onCancel`. Returns the key already pressed, shown
 * while the rest is awaited.
 */
export function useShortcutCapture({
  active,
  onKeys,
  onCancel,
}: {
  active: boolean;
  onKeys: (shortcut: Shortcut | null) => void;
  onCancel: () => void;
}): Shortcut | null {
  const [held, setHeld] = useState<Shortcut | null>(null);
  const callbacks = useRef({ onKeys, onCancel });
  useEffect(() => {
    callbacks.current = { onKeys, onCancel };
  });

  useEffect(() => {
    if (!active) return;
    let first: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const reset = () => {
      clearTimeout(timer);
      first = null;
      setHeld(null);
    };
    const done = (shortcut: Shortcut | null) => {
      reset();
      callbacks.current.onKeys(shortcut);
    };

    const onKey = (event: KeyboardEvent) => {
      if (MODIFIERS.has(event.key) || event.repeat) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.key === "Escape") return callbacks.current.onCancel();
      const key = pressedKey(event);
      if (key === null) return done(null);
      if (pressedMod(event)) return done({ mod: true, keys: [key] });
      if (key === " ") {
        if (first === " ") return done({ mod: false, keys: [" ", " "] });
        if (first !== null) return done(null);
        first = key;
        setHeld({ mod: false, keys: [key] });
        return;
      }
      if (!LETTER_OR_DIGIT.test(key) || first === " ") return done(null);
      clearTimeout(timer);
      if (first !== null) return done({ mod: false, keys: [first, key] });
      first = key;
      setHeld({ mod: false, keys: [key] });
      timer = setTimeout(() => done({ mod: false, keys: [key] }), SEQUENCE_MS);
    };

    window.addEventListener("keydown", onKey, { capture: true });
    return () => {
      window.removeEventListener("keydown", onKey, { capture: true });
      clearTimeout(timer);
      setHeld(null);
    };
  }, [active]);

  return held;
}
