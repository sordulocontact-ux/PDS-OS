"use client";

import { ChooseCardButton } from "@/components/legal/splits/choose-card-button";
import type { SplitDraftState } from "@/components/legal/splits/use-split-draft";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";

const fr = { legalSplits };

/** « Choisir sa fiche » in the editor: the draft's lines of that name are
 * linked to the card, their role, part and publisher untouched. */
export function LinkHolderButton({
  s,
  name,
}: {
  s: SplitDraftState;
  name: string;
}) {
  return (
    <ChooseCardButton
      name={name}
      load={s.people}
      onChoose={async (card) => {
        if (s.draft.creators.some((c) => c.contactId === card.contactId))
          return { ok: false, error: fr.legalSplits.editor.already };
        s.link(name, card);
        return { ok: true };
      }}
    />
  );
}
