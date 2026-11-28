"use client";

import { useId } from "react";

import { FieldError } from "@/components/auth/form-message";
import { ShortcutKeys } from "@/components/shell/shortcuts/shortcut-keys";
import { Button } from "@/components/ui/button";
import { shortcuts as shortcutsText } from "@/lib/i18n/fr/shortcuts";
import type { Shortcut } from "@/lib/shortcuts/definitions";

const fr = { shortcuts: shortcutsText };

/**
 * One shortcut of Paramètres: its name (and its category, small, for a
 * personal one), its keys, « Modifier » (then the page listens, Échap or
 * « Annuler » cancels), and `clear`: « Rétablir » for an app's shortcut once
 * it differs from the default, « Retirer » for a personal one. A refused
 * shortcut says why under the row; `onReplace` offers to take the keys from
 * the personal shortcut that has them.
 */
export function ShortcutRow({
  label,
  caption,
  shortcut,
  held,
  editing,
  pending,
  message,
  clear,
  onReplace,
  onEdit,
  onCancel,
}: {
  label: string;
  caption?: string;
  // Null: a new one, not chosen yet.
  shortcut: Shortcut | null;
  // The first key pressed, while the second is awaited.
  held: Shortcut | null;
  editing: boolean;
  pending: boolean;
  message: string | null;
  clear?: { label: string; ariaLabel: string; onClick: () => void };
  onReplace?: () => void;
  onEdit: () => void;
  onCancel: () => void;
}) {
  const t = fr.shortcuts;
  const errorId = useId();
  return (
    <li className="grid gap-1.5 px-5 py-3">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="text-body-md font-medium">{label}</span>
          {caption && (
            <span className="text-caption text-[color:var(--text-tertiary)]">
              {caption}
            </span>
          )}
        </span>
        {editing ? (
          <span className="flex items-center gap-3">
            {held ? (
              <ShortcutKeys shortcut={held} raised />
            ) : (
              <span
                role="status"
                className="text-body-sm text-[color:var(--text-secondary)]"
              >
                {t.listening}
              </span>
            )}
            <Button variant="outline" size="sm" onClick={onCancel}>
              {t.cancel}
            </Button>
          </span>
        ) : (
          <span className="flex items-center gap-2">
            {shortcut && <ShortcutKeys shortcut={shortcut} className="mr-2" />}
            {clear && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={clear.ariaLabel}
                disabled={pending}
                onClick={clear.onClick}
              >
                {clear.label}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              aria-label={t.changeOf(label)}
              onClick={onEdit}
            >
              {t.change}
            </Button>
          </span>
        )}
      </div>
      {editing && (
        <p className="text-caption text-[color:var(--text-secondary)]">
          {t.listeningHint}
        </p>
      )}
      <FieldError id={errorId}>{message ?? undefined}</FieldError>
      {message && onReplace && (
        <div>
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            aria-describedby={errorId}
            onClick={onReplace}
          >
            {t.replace}
          </Button>
        </div>
      )}
    </li>
  );
}
