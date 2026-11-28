import { z } from "zod";

/**
 * The app's keyboard shortcuts (Réglages › Raccourcis clavier, 27/11/2026),
 * and the keys any shortcut may be (28/11/2026: two keys in a row). Client-
 * safe: read by the listeners, the hints on screen and the settings page.
 * A shortcut is one key alone, the same key with ⌘ (Ctrl off a Mac), two
 * keys in a row (G then F, as Linear or GitHub), or Space pressed twice.
 */
export const SHORTCUT_ACTIONS = [
  "search",
  "create",
  "assistant",
  "capture",
] as const;

export type ShortcutAction = (typeof SHORTCUT_ACTIONS)[number];

export type Shortcut = {
  // ⌘ on a Mac, Ctrl elsewhere: then one key only.
  mod: boolean;
  // Lowercase letters or digits, or " " (Space, only as « Espace Espace »).
  keys: readonly [string] | readonly [string, string];
};

export type ShortcutMap = Record<ShortcutAction, Shortcut>;

export const DEFAULT_SHORTCUTS: ShortcutMap = {
  search: { mod: true, keys: ["k"] },
  create: { mod: false, keys: ["n"] },
  assistant: { mod: false, keys: [" ", " "] },
  // As Figma's comment tool.
  capture: { mod: false, keys: ["c"] },
};

/** Two presses of Space within this delay count as one shortcut. */
export const DOUBLE_PRESS_MS = 350;
/** The second key of a sequence (G then F) within this delay. */
export const SEQUENCE_MS = 1000;

const LETTER_OR_DIGIT = /^[a-z0-9]$/;

// With ⌘ / Ctrl, the browser or the system already answers these (select
// all, copy, find, new tab, print, a tab's number…): never offered.
const TAKEN_WITH_MOD = new Set("acdfghjlmnopqrstuvwxyz0123456789".split(""));

export type ShortcutProblem = "unsupported" | "taken";

/** Why a shortcut cannot be used, or null. */
export function shortcutProblem(shortcut: Shortcut): ShortcutProblem | null {
  const [first, second] = shortcut.keys;
  if (first === " ")
    return second === " " && !shortcut.mod ? null : "unsupported";
  if (!LETTER_OR_DIGIT.test(first)) return "unsupported";
  if (shortcut.mod) {
    if (second !== undefined) return "unsupported";
    return TAKEN_WITH_MOD.has(first) ? "taken" : null;
  }
  if (second !== undefined && !LETTER_OR_DIGIT.test(second))
    return "unsupported";
  return null;
}

/** As kept in the base: « mod+k », « n », « g f », « space space ». */
export function shortcutCode(shortcut: Shortcut): string {
  const keys = shortcut.keys
    .map((key) => (key === " " ? "space" : key))
    .join(" ");
  return shortcut.mod ? `mod+${keys}` : keys;
}

/** A stored shortcut read back (its code, or the first format of 27/11:
 * `{ key, mod, double }`), or null when it is not one. */
export function parseShortcut(value: unknown): Shortcut | null {
  let shortcut: Shortcut | null = null;
  if (typeof value === "string" && value.length <= 16) {
    const mod = value.startsWith("mod+");
    const parts = (mod ? value.slice(4) : value)
      .split(" ")
      .map((part) => (part === "space" ? " " : part));
    if (parts.length === 1) shortcut = { mod, keys: [parts[0]] };
    else if (parts.length === 2) shortcut = { mod, keys: [parts[0], parts[1]] };
  } else if (value && typeof value === "object") {
    const old = value as { key?: unknown; mod?: unknown; double?: unknown };
    if (typeof old.key === "string" && typeof old.mod === "boolean")
      shortcut = {
        mod: old.mod,
        keys: old.double ? [old.key, old.key] : [old.key],
      };
  }
  return shortcut && shortcutProblem(shortcut) === null ? shortcut : null;
}

/** A shortcut as sent by the settings page (its code). */
export const shortcutCodeSchema = z
  .string()
  .max(16)
  .refine((value) => parseShortcut(value) !== null);

export function sameShortcut(a: Shortcut, b: Shortcut): boolean {
  return shortcutCode(a) === shortcutCode(b);
}

/** Whether two shortcuts cannot live together: the same keys, or a key
 * alone that starts the other's sequence (N would always beat N then P). */
export function shortcutsClash(a: Shortcut, b: Shortcut): boolean {
  if (sameShortcut(a, b)) return true;
  if (a.mod || b.mod) return false;
  const [one, two] = a.keys.length === 1 ? [a, b] : [b, a];
  return one.keys.length === 1 && two.keys.length === 2
    ? one.keys[0] === two.keys[0]
    : false;
}

/** The other action already on this shortcut, if any. */
export function shortcutOwner(
  shortcuts: ShortcutMap,
  shortcut: Shortcut,
  except: ShortcutAction,
): ShortcutAction | null {
  return (
    SHORTCUT_ACTIONS.find(
      (action) =>
        action !== except && shortcutsClash(shortcuts[action], shortcut),
    ) ?? null
  );
}

/** The stored overrides on top of the defaults; a bad or clashing entry
 * falls back to its default. */
export function mergeShortcuts(stored: unknown): ShortcutMap {
  const merged: ShortcutMap = { ...DEFAULT_SHORTCUTS };
  if (!stored || typeof stored !== "object") return merged;
  const entries = stored as Partial<Record<string, unknown>>;
  for (const action of SHORTCUT_ACTIONS) {
    const parsed = parseShortcut(entries[action]);
    if (!parsed) continue;
    if (shortcutOwner(merged, parsed, action)) continue;
    merged[action] = parsed;
  }
  return merged;
}

/** Only what differs from the defaults: what is kept in the base. */
export function shortcutOverrides(
  shortcuts: ShortcutMap,
): Partial<Record<ShortcutAction, string>> {
  const overrides: Partial<Record<ShortcutAction, string>> = {};
  for (const action of SHORTCUT_ACTIONS) {
    if (!sameShortcut(shortcuts[action], DEFAULT_SHORTCUTS[action]))
      overrides[action] = shortcutCode(shortcuts[action]);
  }
  return overrides;
}

/** The key a press means, for the settings page and the listeners: one
 * lowercase letter or digit, or " "; null for any other key (Échap, Tab,
 * an arrow) or with ⌥ or Maj. */
export function pressedKey(event: KeyboardEvent): string | null {
  if (event.altKey || event.shiftKey) return null;
  if (event.key === " ") return " ";
  const key = event.key?.toLowerCase() ?? "";
  return key.length === 1 ? key : null;
}

/** Whether ⌘ / Ctrl is held. */
export function pressedMod(event: KeyboardEvent): boolean {
  return event.metaKey || event.ctrlKey;
}
