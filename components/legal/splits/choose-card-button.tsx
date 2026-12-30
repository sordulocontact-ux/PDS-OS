"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type { SplitPersonOption } from "@/lib/legal/splits/party-actions";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legalSplits };

/** The Réseau card picked for a line. */
export type ChosenCard = { contactId: string; label: string };

type Props = {
  name: string;
  load: (fresh?: boolean) => Promise<SplitPersonOption[]>;
  // Links the line to the card; says why when it cannot.
  onChoose: (card: ChosenCard) => Promise<WriteResult>;
};

/** « Choisir sa fiche »: the person of a line known by name only, picked in
 * the Réseau or added to it from here. */
export function ChooseCardButton(props: Props) {
  const t = fr.legalSplits.fix;
  return (
    <DialogButton label={t.choose} title={t.chooseTitle} size="xs" compact>
      {(close) => <CardForm {...props} close={close} />}
    </DialogButton>
  );
}

function CardForm({
  name,
  load,
  onChoose,
  close,
}: Props & { close: () => void }) {
  const t = fr.legalSplits.fix;
  const [card, setCard] = useState<ChosenCard | null>(null);
  const [tried, setTried] = useState(false);
  const { pending, error, run } = useWriteSubmit(close, t.chosen);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        // A contact added from the picker submits its own form (in a modal).
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        setTried(true);
        if (card) run(() => onChoose(card));
      }}
    >
      <PersonPickerField<SplitPersonOption>
        refName="split-card-ref"
        nameName="split-card-name"
        legend={t.card(name)}
        // Cards only: a credit without one links nothing.
        load={(fresh) =>
          load(fresh).then((list) => list.filter((o) => o.contactId))
        }
        defaultRef={null}
        defaultName={null}
        createRoles={["songwriter"]}
        createKind="person"
        refOfContact={(id) => `contact:${id}`}
        onPick={(option) =>
          setCard(
            option?.contactId
              ? { contactId: option.contactId, label: option.label }
              : null,
          )
        }
        allowNameOnly={false}
        required
        error={tried && !card ? t.errors.card : undefined}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.chooseSubmit}
        onCancel={close}
      />
    </form>
  );
}
