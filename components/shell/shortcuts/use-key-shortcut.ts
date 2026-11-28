"use client";

import { useEffect, useRef } from "react";

import { useShortcuts } from "@/components/shell/shortcuts/shortcuts-provider";
import {
  DOUBLE_PRESS_MS,
  SEQUENCE_MS,
  parseShortcut,
  pressedKey,
  pressedMod,
  shortcutCode,
  type Shortcut,
  type ShortcutAction,
} from "@/lib/shortcuts/definitions";

// A key alone types a letter in a field: never taken there.
const TYPES_TEXT =
  "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=textbox], [role=combobox]";
// Space also activates a button or a link.
const TAKES_SPACE = `${TYPES_TEXT}, button, a, [role=button], [role=checkbox], [role=menuitem], [role=option], [role=switch], [role=tab]`;

type Options = { enabled?: boolean; capture?: boolean };

/** Listens for one of the app's own shortcuts (search, « + », PO,
 * capture), as the reader set it. */
export function useKeyShortcut(
  action: ShortcutAction,
  onTrigger: () => void,
  options: Options = {},
) {
  useShortcutListener(useShortcuts().shortcuts[action], onTrigger, options);
}

/**
 * Listens for a shortcut, from any page (the app's own, or one the reader
 * made: `CustomShortcuts`). With ⌘ it answers everywhere; without, never
 * in a field, nor while a window or a menu is open (the keys are theirs).
 * Two keys in a row (G then F) count within SEQUENCE_MS; Espace Espace
 * within DOUBLE_PRESS_MS, and not when the first press scrolled the page
 * (UX test of 15/11/2026, a keyboard reader paging down). `capture`:
 * answers before the bubbling listeners (Finance's ⌘K before the app's); a
 * shortcut already taken (`defaultPrevented`) is skipped.
 */
export function useShortcutListener(
  shortcut: Shortcut | null,
  onTrigger: () => void,
  { enabled = true, capture = false }: Options = {},
) {
  const trigger = useRef(onTrigger);
  useEffect(() => {
    trigger.current = onTrigger;
  });
  // A string, so a new object with the same keys keeps the listener.
  const code = shortcut ? shortcutCode(shortcut) : null;

  useEffect(() => {
    const keys = code ? parseShortcut(code) : null;
    if (!enabled || !keys) return;
    const { mod } = keys;
    const [first, second] = keys.keys;
    const space = first === " ";
    const delay = space ? DOUBLE_PRESS_MS : SEQUENCE_MS;
    // When the first key of a sequence was pressed (0: not waiting).
    let armed = 0;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      const key = pressedKey(event);
      if (key === null || pressedMod(event) !== mod) {
        armed = 0;
        return;
      }
      if (!mod) {
        const typed = key === " " ? TAKES_SPACE : TYPES_TEXT;
        if (event.target instanceof Element && event.target.closest(typed)) {
          armed = 0;
          return;
        }
        if (document.querySelector("[role=dialog], [role=menu]")) {
          armed = 0;
          return;
        }
      }
      if (second === undefined) {
        if (key !== first) return;
        event.preventDefault();
        trigger.current();
        return;
      }
      if (armed && key === second && event.timeStamp - armed < delay) {
        armed = 0;
        event.preventDefault();
        trigger.current();
        return;
      }
      armed = key === first ? event.timeStamp : 0;
    };
    const onScroll = () => {
      armed = 0;
    };
    window.addEventListener("keydown", onKey, { capture });
    if (space)
      window.addEventListener("scroll", onScroll, {
        capture: true,
        passive: true,
      });
    return () => {
      window.removeEventListener("keydown", onKey, { capture });
      if (space)
        window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [enabled, capture, code]);
}
