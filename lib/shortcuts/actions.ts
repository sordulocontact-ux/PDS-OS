"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { inboxEnabled } from "@/lib/email/inbox";
import { shortcuts as t } from "@/lib/i18n/fr/shortcuts";
import { allowedQuickActions } from "@/lib/shell/quick-actions";
import {
  DEFAULT_SHORTCUTS,
  SHORTCUT_ACTIONS,
  parseShortcut,
  shortcutCodeSchema,
} from "@/lib/shortcuts/definitions";
import {
  MAX_CUSTOM_SHORTCUTS,
  TARGET_ID,
  isShortcutAction,
  readShortcuts,
  shortcutUser,
  storedShortcuts,
  withShortcut,
  type ShortcutSettings,
} from "@/lib/shortcuts/settings";
import { shortcutTargets } from "@/lib/shortcuts/targets";
import { createClient } from "@/lib/supabase/server";

const inputSchema = z.object({
  id: z.union([z.enum(SHORTCUT_ACTIONS), z.string().regex(TARGET_ID)]),
  // A code (« g f »); null: back to the default, or no shortcut any more.
  shortcut: shortcutCodeSchema.nullable(),
  // « Remplacer »: the shortcut is taken from the target that had it.
  replace: z.boolean().default(false),
});

export type SaveShortcutResult =
  | { ok: true; settings: ShortcutSettings; done: string }
  | {
      ok: false;
      error: string;
      // What already answers these keys, when it may give them up.
      clash?: string;
    };

/** Makes, changes or takes away one of the reader's shortcuts, or puts an
 * app's default back. Only what differs from the defaults is kept (their
 * own row, RLS); a target must be one the reader may reach. */
export async function saveShortcut(
  input: unknown,
): Promise<SaveShortcutResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.errors.unsupported };
  const access = await requireApproved();
  if (!access.accountId) return { ok: false, error: t.errors.failed };
  const { id, replace } = parsed.data;
  const shortcut = parsed.data.shortcut
    ? parseShortcut(parsed.data.shortcut)
    : null;

  const targets = shortcutTargets(
    access,
    allowedQuickActions(access, { mailbox: inboxEnabled() }),
  );
  const labelOf = (other: string) =>
    isShortcutAction(other)
      ? t.actions[other]
      : (targets.find((target) => target.id === other)?.label ?? other);
  if (!isShortcutAction(id) && shortcut && !targets.some((x) => x.id === id))
    return { ok: false, error: t.errors.failed };

  const supabase = await createClient();
  const { data: row, error: readError } = await supabase
    .from("account_shortcuts")
    .select("shortcuts")
    .maybeSingle();
  if (readError) return { ok: false, error: t.errors.failed };

  let next = readShortcuts(row?.shortcuts);
  const isNew = !isShortcutAction(id) && !(id in next.custom);
  if (
    shortcut &&
    isNew &&
    Object.keys(next.custom).length >= MAX_CUSTOM_SHORTCUTS
  )
    return { ok: false, error: t.errors.tooMany };

  // The keys asked for, or the default put back (it may clash too: its keys
  // were given to a target meanwhile).
  const keys =
    shortcut ?? (isShortcutAction(id) ? DEFAULT_SHORTCUTS[id] : null);
  if (keys) {
    let owner = shortcutUser(next, keys, id);
    // The app's own shortcuts always keep theirs: only a target gives way.
    while (owner && replace && !isShortcutAction(owner)) {
      next = withShortcut(next, owner, null);
      owner = shortcutUser(next, keys, id);
    }
    if (owner)
      return {
        ok: false,
        error: t.errors.ownerOf(labelOf(owner)),
        clash: isShortcutAction(owner) ? undefined : owner,
      };
  }
  next = withShortcut(next, id, shortcut);

  const { error } = await supabase.from("account_shortcuts").upsert({
    account_id: access.accountId,
    shortcuts: storedShortcuts(next),
    updated_at: new Date().toISOString(),
  });
  if (error) return { ok: false, error: t.errors.failed };
  return {
    ok: true,
    settings: next,
    done: shortcut ? t.saved : isShortcutAction(id) ? t.restored : t.removed,
  };
}
