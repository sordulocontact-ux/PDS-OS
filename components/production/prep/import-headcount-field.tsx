"use client";

import { FieldFrame } from "@/components/ui/form-layout";
import { Input } from "@/components/ui/input";
import { productionImport } from "@/lib/i18n/fr/production-import";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import { MAX_HEADCOUNT } from "@/lib/production/roles";

const fr = { productionNeeds, productionImport };

/** The number of people of an imported need: the person's, 1 by default,
 * never proposed by PO. Red with its reason after a wrong « Appliquer ». */
export function ImportHeadcountField({
  id,
  value,
  invalid,
  disabled,
  onChange,
}: {
  id: string;
  value: string;
  invalid: boolean;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const errorId = `${id}-error`;
  return (
    <FieldFrame
      label={fr.productionNeeds.fields.headcount}
      htmlFor={id}
      required
      error={
        invalid ? fr.productionImport.errors.headcount(MAX_HEADCOUNT) : null
      }
      errorId={errorId}
      className="mt-1"
    >
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_HEADCOUNT}
        required
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className="w-28"
      />
    </FieldFrame>
  );
}
