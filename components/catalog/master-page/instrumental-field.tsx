"use client";

import { useState } from "react";

import { CheckboxField } from "@/components/ui/checkbox-field";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { FormMessage } from "@/components/auth/form-message";
import { setMasterInstrumental } from "@/lib/catalog/master/instrumental-actions";
import { masterPage } from "@/lib/i18n/fr/master-page";

const fr = { masterPage };

/**
 * « Instrumental » under the credits: ticked, the lack of an author is no
 * gap (the Titres of a collective, Sacha 28/11/2026). Saved as soon as it is
 * ticked; read only for whoever cannot write the Catalogue.
 */
export function InstrumentalField({
  masterId,
  instrumental,
  canEdit,
}: {
  masterId: string;
  instrumental: boolean;
  canEdit: boolean;
}) {
  const t = fr.masterPage.credits;
  const [checked, setChecked] = useState(instrumental);
  const { pending, error, run } = useWriteSubmit(
    undefined,
    t.instrumentalSaved,
  );
  if (!canEdit && !instrumental) return null;
  return (
    <div className="flex flex-col gap-2">
      <CheckboxField
        label={t.instrumental}
        checked={checked}
        disabled={!canEdit || pending}
        onChange={(next) => {
          setChecked(next);
          run(async () => {
            const result = await setMasterInstrumental(masterId, next);
            if (!result.ok) setChecked(!next);
            return result;
          });
        }}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
    </div>
  );
}
