"use client";

import { FormHeadAmount, FormHeadTitle } from "@/components/ui/form-head";

/**
 * The head of a Production form that creates or changes a priced record
 * (an equipment line, a quote), as its row or card shows it: its name,
 * then its amount large (the spend's form, Sacha 30/11/2026). Its facts
 * follow in rows (FormRows).
 */
export function RecordFormHead({
  idPrefix,
  nameLabel,
  defaultName,
  nameError,
  amountName,
  amountLabel,
  defaultAmount,
  amountError,
  amountHint,
  requiredAmount = false,
}: {
  idPrefix: string;
  // What the name is called, for screen readers and as the placeholder.
  nameLabel: string;
  defaultName?: string;
  nameError?: string | null;
  amountName: string;
  amountLabel: string;
  defaultAmount?: string;
  amountError?: string | null;
  // Said under the amount while it is not in error (a calculation).
  amountHint?: string;
  requiredAmount?: boolean;
}) {
  const amountId = `${idPrefix}-${amountName}`;
  return (
    <div className="flex flex-col gap-2">
      <FormHeadTitle
        id={`${idPrefix}-label`}
        name="label"
        label={nameLabel}
        required
        maxLength={200}
        defaultValue={defaultName ?? ""}
        error={nameError}
      />
      <FormHeadAmount
        id={amountId}
        name={amountName}
        label={amountLabel}
        unit="€"
        aria-required={requiredAmount || undefined}
        defaultValue={defaultAmount ?? ""}
        error={amountError}
        hint={amountHint}
      />
    </div>
  );
}
