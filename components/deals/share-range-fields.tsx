"use client";

import { Field } from "@/components/auth/field";
import type { RangeInput } from "@/lib/deals/objective";

/**
 * A share as a range on one line, « [ 50 ] % à [ 70 ] % » (proto « Parcours
 * d'un deal » v5): at least, then at most; each field keeps its label for
 * screen readers only (the row says whose share it is).
 */
export function ShareRangeFields({
  id,
  value,
  onChange,
  invalid = false,
  labels,
}: {
  id: string;
  value: RangeInput;
  onChange: (value: RangeInput) => void;
  invalid?: boolean;
  labels: { atLeast: string; atMost: string; to: string; whose: string };
}) {
  const field = (key: keyof RangeInput, label: string) => (
    <span className="w-[5.5rem] shrink-0">
      <Field
        id={`${id}-${key}`}
        name={`${id}-${key}`}
        label={`${label} · ${labels.whose}`}
        hideLabel
        inputMode="decimal"
        autoComplete="off"
        suffix="%"
        value={value[key]}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange({ ...value, [key]: event.target.value })}
      />
    </span>
  );
  return (
    <span className="flex items-center gap-2">
      {field("min", labels.atLeast)}
      <span className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
        {labels.to}
      </span>
      {field("max", labels.atMost)}
    </span>
  );
}
