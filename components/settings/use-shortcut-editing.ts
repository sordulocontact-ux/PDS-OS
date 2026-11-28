"use client";

import { useState } from "react";

import { useShortcutCapture } from "@/components/settings/use-shortcut-capture";
import { shortcutText } from "@/components/shell/shortcuts/shortcut-keys";
import { useShortcuts } from "@/components/shell/shortcuts/shortcuts-provider";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { shortcuts as shortcutsText } from "@/lib/i18n/fr/shortcuts";
import { saveShortcut } from "@/lib/shortcuts/actions";
import {
  shortcutCode,
  shortcutProblem,
  type Shortcut,
} from "@/lib/shortcuts/definitions";
import { isShortcutAction, shortcutUser } from "@/lib/shortcuts/settings";

const fr = { shortcuts: shortcutsText };

/** A refused shortcut: why, and the personal shortcut that may give way. */
type Refusal = {
  id: string;
  message: string;
  clash?: { shortcut: Shortcut };
};

/**
 * What happens on Paramètres › Raccourcis clavier: one row listens for new
 * keys (`editing`; `draft` is a target just chosen, not saved yet), the
 * keys are checked here then by the server, every write goes through
 * `useWriteSubmit` and the saved settings replace the app's at once.
 */
export function useShortcutEditing() {
  const { settings, targets, setSettings } = useShortcuts();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  // The row a write was asked for, where its error shows.
  const [last, setLast] = useState<string | null>(null);
  const { pending, error, setError, run } = useWriteSubmit(() => {
    setEditing(null);
    setDraft(null);
    setRefusal(null);
  }, fr.shortcuts.saved);

  const labelOf = (id: string) =>
    isShortcutAction(id)
      ? fr.shortcuts.actions[id]
      : (targets.find((target) => target.id === id)?.label ?? id);

  function save(id: string, shortcut: Shortcut | null, replace = false) {
    setLast(id);
    setRefusal(null);
    run(async () => {
      const result = await saveShortcut({
        id,
        shortcut: shortcut ? shortcutCode(shortcut) : null,
        replace,
      });
      if (result.ok) setSettings(result.settings);
      else if (result.clash && shortcut)
        setRefusal({
          id,
          message: result.error,
          clash: { shortcut },
        });
      return result;
    });
  }

  function cancel() {
    setEditing(null);
    setDraft(null);
    setRefusal(null);
    setError(null);
  }

  function start(id: string) {
    setError(null);
    setRefusal(null);
    setLast(id);
    setEditing(id);
  }

  function choose(id: string) {
    setDraft(id);
    start(id);
  }

  function check(id: string, shortcut: Shortcut | null) {
    const t = fr.shortcuts.errors;
    setLast(id);
    if (!shortcut) return setRefusal({ id, message: t.unsupported });
    const keys = shortcutText(shortcut);
    const problem = shortcutProblem(shortcut);
    if (problem)
      return setRefusal({
        id,
        message: problem === "taken" ? t.taken(keys) : t.unsupported,
      });
    const owner = shortcutUser(settings, shortcut, id);
    if (!owner) return save(id, shortcut);
    setRefusal({
      id,
      message: t.owner(keys, labelOf(owner)),
      // Only a personal shortcut gives way; the app's own keep theirs.
      clash: isShortcutAction(owner) ? undefined : { shortcut },
    });
  }

  const held = useShortcutCapture({
    active: editing !== null && !pending,
    onKeys: (shortcut) => editing && check(editing, shortcut),
    onCancel: cancel,
  });

  return {
    settings,
    editing,
    draft,
    pending,
    held,
    // The refusal or the server's error of one row.
    messageOf: (id: string) =>
      last !== id ? null : refusal?.id === id ? refusal.message : error,
    clashOf: (id: string) =>
      refusal?.id === id ? (refusal.clash?.shortcut ?? null) : null,
    start,
    choose,
    cancel,
    reset: (id: string) => save(id, null),
    replace: (id: string, shortcut: Shortcut) => save(id, shortcut, true),
  };
}
