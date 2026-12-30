"use client";

import { ChooseCardButton } from "@/components/legal/splits/choose-card-button";
import { usePickerLoad } from "@/components/network/use-picker-load";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { saveSplitDraft } from "@/lib/legal/splits/actions";
import { listSplitPeople } from "@/lib/legal/splits/party-actions";
import type { SplitLine } from "@/lib/legal/splits/queries";
import { shareOf } from "@/lib/legal/splits/shares";

const fr = { legalSplits };

/** A split read (not in the editor), as a card is picked from it. */
export type ReadSplit = {
  projectId: string;
  masterId: string;
  // The draft's reason, kept when it is saved again.
  note: string;
  lines: SplitLine[];
};

/** « Choisir sa fiche » on a split read: saved as a draft as it is, every
 * line of that name linked to the card, its role and part untouched. */
export function LinkLineButton({
  split,
  name,
}: {
  split: ReadSplit;
  name: string;
}) {
  const load = usePickerLoad(() => listSplitPeople(split.masterId));
  const mine = (l: SplitLine) => !l.house && !l.contactId && l.name === name;
  return (
    <ChooseCardButton
      name={name}
      load={load}
      onChoose={async (card) => {
        if (split.lines.some((l) => l.contactId === card.contactId))
          return { ok: false, error: fr.legalSplits.editor.already };
        const saved = await saveSplitDraft({
          projectId: split.projectId,
          masterId: split.masterId,
          note: split.note,
          lines: split.lines.map((l) => ({
            name: mine(l) ? card.label : l.name,
            role: l.role,
            share: shareOf(l.units),
            contactId: mine(l) ? card.contactId : l.contactId,
            creditId: l.creditId,
            represents: l.represents,
            house: l.house,
            origin: l.origin ?? null,
          })),
        });
        return saved.ok ? { ok: true } : saved;
      }}
    />
  );
}
