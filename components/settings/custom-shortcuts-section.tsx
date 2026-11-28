"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { ShortcutRow } from "@/components/settings/shortcut-row";
import { ShortcutTargetDialog } from "@/components/settings/shortcut-target-dialog";
import type { useShortcutEditing } from "@/components/settings/use-shortcut-editing";
import { useShortcuts } from "@/components/shell/shortcuts/shortcuts-provider";
import { PageSection } from "@/components/shell/page-section";
import { Button } from "@/components/ui/button";
import { Rows } from "@/components/ui/rows";
import { shortcuts as shortcutsText } from "@/lib/i18n/fr/shortcuts";

const fr = { shortcuts: shortcutsText };

/**
 * « Mes raccourcis »: one row per shortcut the reader made, then
 * « Nouveau raccourci », which asks for the action or page and listens for
 * its keys (a row not saved yet, gone on Échap).
 */
export function CustomShortcutsSection({
  edit,
}: {
  edit: ReturnType<typeof useShortcutEditing>;
}) {
  const t = fr.shortcuts;
  const { targets } = useShortcuts();
  const [picking, setPicking] = useState(false);
  const { settings, draft } = edit;

  // A target the reader may no longer reach keeps its keys, unheard.
  const used = Object.keys(settings.custom).filter((id) =>
    targets.some((target) => target.id === id),
  );
  const free = targets.filter((target) => !used.includes(target.id));
  const rows = [...used, ...(draft && !used.includes(draft) ? [draft] : [])];

  return (
    <PageSection id="custom-shortcuts" title={t.sections.custom}>
      {rows.length > 0 && (
        <Rows>
          {rows.map((id) => {
            const target = targets.find((x) => x.id === id);
            const label = target?.label ?? id;
            const clash = edit.clashOf(id);
            return (
              <ShortcutRow
                key={id}
                label={label}
                caption={target && t.targets.groups[target.group]}
                shortcut={settings.custom[id] ?? null}
                held={edit.editing === id ? edit.held : null}
                editing={edit.editing === id}
                pending={edit.pending}
                message={edit.messageOf(id)}
                clear={
                  settings.custom[id]
                    ? {
                        label: t.remove,
                        ariaLabel: t.removeOf(label),
                        onClick: () => edit.reset(id),
                      }
                    : undefined
                }
                onReplace={clash ? () => edit.replace(id, clash) : undefined}
                onEdit={() => edit.start(id)}
                onCancel={edit.cancel}
              />
            );
          })}
        </Rows>
      )}
      <div>
        <Button
          variant="outline"
          disabled={edit.pending || draft !== null}
          onClick={() => setPicking(true)}
        >
          <IconPlus aria-hidden />
          {t.newShortcut}
        </Button>
      </div>
      <ShortcutTargetDialog
        open={picking}
        targets={free}
        onOpenChange={setPicking}
        onPick={(target) => edit.choose(target.id)}
      />
    </PageSection>
  );
}
