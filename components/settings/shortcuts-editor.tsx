"use client";

import { CustomShortcutsSection } from "@/components/settings/custom-shortcuts-section";
import { ShortcutRow } from "@/components/settings/shortcut-row";
import { useShortcutEditing } from "@/components/settings/use-shortcut-editing";
import { PageSection } from "@/components/shell/page-section";
import { Rows } from "@/components/ui/rows";
import { shortcuts as shortcutsText } from "@/lib/i18n/fr/shortcuts";
import {
  DEFAULT_SHORTCUTS,
  SHORTCUT_ACTIONS,
  sameShortcut,
} from "@/lib/shortcuts/definitions";

const fr = { shortcuts: shortcutsText };

/**
 * Paramètres › Raccourcis clavier: the app's own shortcuts (« Modifier »
 * listens for new keys, « Rétablir » puts the default back), then the
 * reader's own, each leading to an action or a page. Saved at once, taken
 * by the whole app at once.
 */
export function ShortcutsEditor() {
  const t = fr.shortcuts;
  const edit = useShortcutEditing();
  const { settings } = edit;

  return (
    <div className="flex flex-col gap-8">
      <PageSection id="app-shortcuts" title={t.sections.app}>
        <Rows>
          {SHORTCUT_ACTIONS.map((action) => {
            const label = t.actions[action];
            const shortcut = settings.shortcuts[action];
            const changed = !sameShortcut(shortcut, DEFAULT_SHORTCUTS[action]);
            const clash = edit.clashOf(action);
            return (
              <ShortcutRow
                key={action}
                label={label}
                shortcut={shortcut}
                held={edit.editing === action ? edit.held : null}
                editing={edit.editing === action}
                pending={edit.pending}
                message={edit.messageOf(action)}
                clear={
                  changed
                    ? {
                        label: t.reset,
                        ariaLabel: t.resetOf(label),
                        onClick: () => edit.reset(action),
                      }
                    : undefined
                }
                onReplace={
                  clash ? () => edit.replace(action, clash) : undefined
                }
                onEdit={() => edit.start(action)}
                onCancel={edit.cancel}
              />
            );
          })}
        </Rows>
      </PageSection>
      <CustomShortcutsSection edit={edit} />
    </div>
  );
}
