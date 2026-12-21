"use client";

import { Field } from "@/components/auth/field";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";

const fr = { legalSplits };

/** One right holder's part, typed by a person (never proposed): 40 px,
 * right-aligned tabular figures, « % » at its end; its miss under it. */
export function ShareField({
  id,
  name,
  value,
  error,
  onChange,
}: {
  id: string;
  // Whose part: its accessible label.
  name: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const t = fr.legalSplits.editor;
  return (
    <Field
      id={id}
      name={id}
      label={t.shareLabel(name)}
      hideLabel
      aria-required
      inputMode="decimal"
      autoComplete="off"
      placeholder={t.sharePlaceholder}
      suffix="%"
      value={value}
      error={error}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 pr-9 text-right text-base font-medium tabular-nums md:text-sm"
    />
  );
}
