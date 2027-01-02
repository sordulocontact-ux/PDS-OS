"use client";

import { Field } from "@/components/auth/field";
import { FieldError } from "@/components/auth/form-message";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";

const fr = { legalFormalities };

type Arrangement = { scope: string; detail: string };

/** « Arrangement ← autorisation pour toutes les exploitations ou certaines
 * exploitations déterminées ». */
export function ArrangementField({
  id,
  label,
  required = false,
  disabled,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  disabled: boolean;
  value: Arrangement;
  error?: string;
  onChange: (next: Arrangement) => void;
}) {
  const t = fr.legalFormalities;
  return (
    // The exploitations named under the choice, when some only.
    <div className="flex flex-col gap-2">
      {/* Two choices: side by side (Sacha, 09/11/2026). */}
      <fieldset disabled={disabled} className="flex flex-col gap-1.5">
        <SegmentedControl
          aria-label={label}
          fill
          options={Object.entries(t.arrangementSegments).map(([v, l]) => ({
            value: v,
            label: l,
          }))}
          value={value.scope || null}
          // Optional unless a participant arranged: it can be undone.
          deselectable={!required}
          onChange={(scope) => onChange({ ...value, scope: scope ?? "" })}
        />
        <FieldError id={`${id}-arrangement-error`}>{error}</FieldError>
      </fieldset>
      {value.scope === "specific" && (
        <Field
          name={`${id}-arrangement-detail`}
          label={t.arrangementScopes.specific}
          value={value.detail}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, detail: e.target.value })}
        />
      )}
    </div>
  );
}
