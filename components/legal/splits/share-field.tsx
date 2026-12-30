"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";

const fr = { legalSplits };

/** One right holder's part: 40 px, right-aligned tabular figures, « % » at
 * its end; its miss under it. A creator's is typed by a person, never
 * proposed; a publisher's shows the `computed` one while nothing is typed. */
export function ShareField({
  id,
  name,
  value,
  computed = "",
  error,
  onChange,
}: {
  id: string;
  // Whose part: its accessible label.
  name: string;
  value: string | undefined;
  computed?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const t = fr.legalSplits.editor;
  // Emptied, it stays empty while being retyped; the computed part comes
  // back once left.
  const [emptied, setEmptied] = useState(false);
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
      value={emptied ? "" : value || computed}
      error={error}
      onChange={(event) => {
        setEmptied(event.target.value === "");
        onChange(event.target.value);
      }}
      onBlur={() => setEmptied(false)}
      className="h-10 pr-9 text-right text-base font-medium tabular-nums md:text-sm"
    />
  );
}
