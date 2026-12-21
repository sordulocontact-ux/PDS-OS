"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legalContracts, legalDemarches };

/** « Modifier la rémunération » before the contract is generated, in a
 * dialog opened from the Contrat card's « ⋯ » (Sacha, 17/12/2026). */
export function FeeForm({
  name,
  value,
  onSave,
  onDone,
}: {
  // The field's name (one per person on a page).
  name: string;
  value: string;
  onSave: (value: string) => Promise<WriteResult>;
  onDone: () => void;
}) {
  const t = fr.legalDemarches.cards;
  const [draft, setDraft] = useState(value);
  const submit = useWriteSubmit(onDone, fr.legalContracts.checklist.feeSaved);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit.run(() => onSave(draft));
      }}
    >
      <FormRows>
        <Field
          name={name}
          label={t.fee}
          autoFocus
          inputMode="decimal"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </FormRows>
      <FormMessage kind="error">{submit.error}</FormMessage>
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.save}
        onCancel={onDone}
      />
    </form>
  );
}
