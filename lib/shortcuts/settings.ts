import {
  DEFAULT_SHORTCUTS,
  SHORTCUT_ACTIONS,
  mergeShortcuts,
  parseShortcut,
  shortcutCode,
  shortcutOverrides,
  shortcutsClash,
  type Shortcut,
  type ShortcutAction,
  type ShortcutMap,
} from "@/lib/shortcuts/definitions";

/**
 * All the reader's shortcuts: the app's own (search, « + », PO, capture:
 * each has a default) and those they made for a target (a new project, a
 * page…: lib/shortcuts/targets.ts, none by default). Client-safe. Kept in
 * one object of `account_shortcuts`, `{ id: "g f" }`, only what differs.
 */
export type ShortcutSettings = {
  shortcuts: ShortcutMap;
  // By target id, in the order they were made.
  custom: Record<string, Shortcut>;
};

/** A target's id (lib/shortcuts/targets.ts), as kept in the base beside
 * the app's own shortcuts. */
export const TARGET_ID = /^(create|go):[a-z0-9/_-]{1,60}$/;

/** An app's action, or a target's id. */
export type ShortcutId = ShortcutAction | string;

/** Enough for anyone; keeps the row under the table's size check. */
export const MAX_CUSTOM_SHORTCUTS = 60;

export const DEFAULT_SETTINGS: ShortcutSettings = {
  shortcuts: DEFAULT_SHORTCUTS,
  custom: {},
};

export function isShortcutAction(id: ShortcutId): id is ShortcutAction {
  return (SHORTCUT_ACTIONS as readonly string[]).includes(id);
}

/** The shortcut of an app's action or of a target, or null. */
export function shortcutOf(
  settings: ShortcutSettings,
  id: ShortcutId,
): Shortcut | null {
  return isShortcutAction(id)
    ? settings.shortcuts[id]
    : (settings.custom[id] ?? null);
}

/** Whatever else this shortcut would clash with (the same keys, or a key
 * alone starting a sequence), if anything. */
export function shortcutUser(
  settings: ShortcutSettings,
  shortcut: Shortcut,
  except: ShortcutId,
): ShortcutId | null {
  const ids = [...SHORTCUT_ACTIONS, ...Object.keys(settings.custom)];
  return (
    ids.find((id) => {
      if (id === except) return false;
      const used = shortcutOf(settings, id);
      return used !== null && shortcutsClash(used, shortcut);
    }) ?? null
  );
}

/** The stored row read back: the app's shortcuts on top of their defaults,
 * then the targets' ones; a bad or clashing entry is left out. */
export function readShortcuts(stored: unknown): ShortcutSettings {
  const settings: ShortcutSettings = {
    shortcuts: mergeShortcuts(stored),
    custom: {},
  };
  if (!stored || typeof stored !== "object") return settings;
  for (const [id, value] of Object.entries(stored)) {
    if (!TARGET_ID.test(id)) continue;
    if (Object.keys(settings.custom).length >= MAX_CUSTOM_SHORTCUTS) break;
    const shortcut = parseShortcut(value);
    if (!shortcut || shortcutUser(settings, shortcut, id)) continue;
    settings.custom[id] = shortcut;
  }
  return settings;
}

/** What is kept in the base: the app's shortcuts that differ from their
 * default, and every target's. */
export function storedShortcuts(
  settings: ShortcutSettings,
): Record<string, string> {
  const custom = Object.fromEntries(
    Object.entries(settings.custom).map(([id, s]) => [id, shortcutCode(s)]),
  );
  return { ...shortcutOverrides(settings.shortcuts), ...custom };
}

/** One shortcut changed; null puts an app's default back, or takes a
 * target's shortcut away. */
export function withShortcut(
  settings: ShortcutSettings,
  id: ShortcutId,
  shortcut: Shortcut | null,
): ShortcutSettings {
  if (isShortcutAction(id))
    return {
      ...settings,
      shortcuts: {
        ...settings.shortcuts,
        [id]: shortcut ?? DEFAULT_SHORTCUTS[id],
      },
    };
  const custom = { ...settings.custom };
  if (shortcut) custom[id] = shortcut;
  else delete custom[id];
  return { ...settings, custom };
}
