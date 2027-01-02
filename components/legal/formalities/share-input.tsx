"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { exactShare, unitsOf } from "@/lib/legal/splits/shares";

// « 12, » being typed reads 12; empty or zero is no share; anything else
// (« abc », 130) is not read.
function read(text: string): number | null {
  const clean = text.trim().replace(/[.,]$/, "");
  return clean === "" || /^0+([.,]0*)?$/.test(clean) ? 0 : unitsOf(clean);
}

/** A line's Phono share, as the bulletin prints it. What is typed stays as
 * typed until the field is left. */
export function ShareInput({
  id,
  label,
  units,
  invalid,
  disabled,
  onUnits,
}: {
  id: string;
  label: string;
  units: number;
  invalid: boolean;
  disabled: boolean;
  onUnits: (units: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const wrong = draft !== null && read(draft) === null;
  return (
    <span className="relative block w-22">
      <Input
        id={id}
        aria-label={label}
        aria-invalid={invalid || wrong || undefined}
        inputMode="decimal"
        autoComplete="off"
        className="h-9 pr-7 text-right tabular-nums"
        value={draft ?? exactShare(units)}
        disabled={disabled}
        onChange={(e) => {
          setDraft(e.target.value);
          const typed = read(e.target.value);
          if (typed !== null && typed !== units) onUnits(typed);
        }}
        onBlur={() => setDraft(null)}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-sm text-muted-foreground"
      >
        %
      </span>
    </span>
  );
}
