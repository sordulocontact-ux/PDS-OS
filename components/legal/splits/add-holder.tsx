"use client";

import { useState } from "react";

import { PersonPickerField } from "@/components/network/person-picker-field";
import type {
  NewHolder,
  SplitDraftState,
} from "@/components/legal/splits/use-split-draft";
import { Button } from "@/components/ui/button";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type { SplitPersonOption } from "@/lib/legal/splits/party-actions";

const fr = { legalSplits };

/**
 * « Ajouter une personne » opened (Sacha 17/12/2026): the Réseau's search,
 * the title's credited people first (listSplitPeople), a person added to
 * the Réseau from here, or only a name. The choice stays a field until
 * « Ajouter » (a choice is set on saving only, retours du 17/12); the
 * person then joins the list with what PDS OS knows of them, no part.
 */
export function AddHolder({
  s,
  onClose,
}: {
  s: SplitDraftState;
  onClose: () => void;
}) {
  const t = fr.legalSplits.editor;
  const [pick, setPick] = useState<NewHolder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const add = () => {
    if (!pick || (!pick.option && !pick.name.trim()))
      return setError(t.personMissing);
    if (s.has(pick)) return setError(t.already);
    s.add(pick);
    onClose();
  };
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4">
      <PersonPickerField<SplitPersonOption>
        refName="split-add-ref"
        nameName="split-add-name"
        legend={t.addLegend}
        hideLegend
        load={s.people}
        defaultRef={null}
        defaultName={null}
        matchName={false}
        createRoles={["songwriter"]}
        createKind="person"
        refOfContact={(id) => `contact:${id}`}
        onPick={(option, name) => {
          setError(null);
          setPick({ option, name });
        }}
        error={error ?? undefined}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          {t.cancel}
        </Button>
        <Button type="button" variant="outline" onClick={add}>
          {t.addConfirm}
        </Button>
      </div>
    </div>
  );
}
