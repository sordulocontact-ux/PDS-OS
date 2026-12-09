"use client";

import { Field } from "@/components/auth/field";
import { FieldFrame } from "@/components/ui/form-layout";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { contracts } from "@/lib/i18n/fr/contracts";
import { core } from "@/lib/i18n/fr/core";

const fr = { contracts, core };

/** The field's name: read by the form at submit, never by saveContract. */
export const SIGNED_ON_FIELD = "alreadySignedOn";

/**
 * « Déjà signé » of a dropped contract (Sacha 26/11/2026): ticked, its
 * signature day, filled from the document (« Fait à Paris, le … »); the
 * contract then enters as signed. Never ticked by the code: being signed is
 * said by whoever drops it.
 */
export function AlreadySignedField({
  checked,
  onChecked,
  signedOn,
  error,
}: {
  checked: boolean;
  onChecked: (checked: boolean) => void;
  // Read from the document, corrigible.
  signedOn: string | null;
  error: string | null;
}) {
  const t = fr.contracts.creation;
  const yesNo = fr.core.forms.yesNo;
  return (
    <div className="flex flex-col gap-1">
      <FieldFrame label={t.alreadySigned}>
        <div>
          <SegmentedControl
            aria-label={t.alreadySigned}
            options={[
              { value: "no", label: yesNo.no },
              { value: "yes", label: yesNo.yes },
            ]}
            value={checked ? "yes" : "no"}
            onChange={(value) => onChecked(value === "yes")}
          />
        </div>
      </FieldFrame>
      {checked && (
        <Field
          name={SIGNED_ON_FIELD}
          type="date"
          label={t.signedOn}
          required
          defaultValue={signedOn ?? ""}
          error={error ?? undefined}
          className="h-10 text-base md:text-sm"
        />
      )}
    </div>
  );
}
