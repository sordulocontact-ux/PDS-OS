"use client";

import { useShortcuts } from "@/components/shell/shortcuts/shortcuts-provider";
import { Kbd } from "@/components/ui/kbd";
import { shortcuts as shortcutsText } from "@/lib/i18n/fr/shortcuts";
import type { Shortcut, ShortcutAction } from "@/lib/shortcuts/definitions";
import { shortcutOf } from "@/lib/shortcuts/settings";
import { cn } from "@/lib/utils";

const fr = { shortcuts: shortcutsText };

/** The keys to press, as written on screen: « ⌘K », « N », « G » then
 * « F », or « Espace » twice. */
export function shortcutParts(shortcut: Shortcut): string[] {
  const t = fr.shortcuts.keys;
  const parts = shortcut.keys.map((key) =>
    key === " " ? t.space : key.toUpperCase(),
  );
  return shortcut.mod ? [`${t.mod}${parts[0]}`] : parts;
}

/** The same in one string, inside a sentence or a label: « G puis F ». */
export function shortcutText(shortcut: Shortcut): string {
  const parts = shortcutParts(shortcut);
  if (parts.length < 2 || parts[0] === parts[1]) return parts.join(" ");
  return parts.join(` ${fr.shortcuts.keys.then} `);
}

/**
 * A shortcut of the reader, in keys (`Kbd`): an app's own (`action`: the
 * search's ⌘K, the « + »'s N, PO's Espace Espace), one they made
 * (`target`: a target's id, nothing when it has none), or one not saved
 * yet (`shortcut`, the settings page). `raised` = a key to press now.
 */
export function ShortcutKeys({
  action,
  target,
  shortcut,
  raised = false,
  className,
}: {
  action?: ShortcutAction;
  target?: string;
  shortcut?: Shortcut;
  raised?: boolean;
  className?: string;
}) {
  const { settings } = useShortcuts();
  const id = action ?? target;
  const shown = shortcut ?? (id ? shortcutOf(settings, id) : null);
  if (!shown) return null;
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {shortcutParts(shown).map((part, index) => (
        <Kbd key={index} raised={raised}>
          {part}
        </Kbd>
      ))}
    </span>
  );
}
