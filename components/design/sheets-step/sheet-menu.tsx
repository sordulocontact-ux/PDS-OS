"use client";

import { IconPenWriting2, IconUser } from "nucleo-sharp-essential";

import { DesignateInline } from "@/components/design/people/designate-inline";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { toast } from "@/components/ui/toast";
import { openSheetVersion } from "@/lib/design/actions/sheet-step";
import type { Member } from "@/lib/framing/related";
import { designSteps } from "@/lib/i18n/fr/design-steps";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * The Fiche's « ⋯ »: « Changer qui écrit la fiche » for the project's owner
 * (the designation made once in the Direction créative, changed sheet by
 * sheet), « Modifier (nouvelle version) » for its writer once validated.
 * Nothing when neither applies.
 */
export function SheetMenu({
  projectId,
  sheetId,
  title,
  change,
  newVersion,
}: {
  projectId: string;
  sheetId: string;
  title: string;
  change: { members: Member[]; current: Member | null } | null;
  // The next version's number, when its writer may open it.
  newVersion: number | null;
}) {
  const actions: RowAction[] = [];
  if (change)
    actions.push({
      key: "who",
      label: t.cards.whoWrites,
      icon: IconUser,
      dialog: {
        title: t.cards.whoWrites,
        body: (close) => (
          <DesignateInline
            onDone={close}
            projectId={projectId}
            scope="sheet"
            sheetId={sheetId}
            name={`responsible-${sheetId}`}
            label={t.responsibleLabel}
            members={change.members}
            suggestion={change.current}
            hint=""
            done={Object.fromEntries(
              change.members.map((m) => [m.personId, t.designated(m.name, title)]),
            )}
          />
        ),
      },
    });
  if (newVersion !== null)
    actions.push({
      key: "version",
      label: t.newVersion,
      icon: IconPenWriting2,
      onSelect: async () => {
        const r = await openSheetVersion({ projectId, sheetId });
        if (r.ok) toast.success(t.newVersionDone(newVersion));
        else toast.error(r.error);
      },
    });
  return <RowActions label={t.cards.more(title)} actions={actions} />;
}
