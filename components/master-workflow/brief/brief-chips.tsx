"use client";

import { useId, useOptimistic } from "react";

import { FieldError } from "@/components/auth/form-message";
import { FilterChip } from "@/components/ui/filter-chip";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { masterBrief };

const t = fr.masterBrief;

export type BriefChip = {
  key: string;
  label: string;
  // Always chosen, never changed (Mix final, Master final).
  fixed?: boolean;
};

/**
 * Several things chosen among a few, all in sight as chips (the Brief's
 * deliverables and delivery formats): a click chooses or drops one, saved at
 * once (`onChange` gets the keys chosen, in the order of `chips`), the code's
 * refusal in red under them. The chip shows its new state before the answer.
 * `readOnly`: the chosen ones, written in a line.
 */
export function BriefChips({
  label,
  chips,
  chosen,
  onChange,
  readOnly = false,
}: {
  label: string;
  chips: BriefChip[];
  chosen: readonly string[];
  onChange: (keys: string[]) => Promise<WriteResult>;
  readOnly?: boolean;
}) {
  const [shown, setShown] = useOptimistic(chosen);
  const { pending, error, run } = useWriteSubmit(undefined, t.changed);
  const errorId = useId();
  if (readOnly)
    return (
      <p className="text-sm">
        {chips
          .filter((c) => shown.includes(c.key))
          .map((c) => c.label)
          .join(" · ") || "–"}
      </p>
    );
  const toggle = (key: string) => {
    const next = chips
      .filter((c) =>
        c.fixed
          ? true
          : c.key === key
            ? !shown.includes(key)
            : shown.includes(c.key),
      )
      .map((c) => c.key);
    run(async () => {
      setShown(next);
      return onChange(next);
    });
  };
  return (
    <div className="flex flex-col gap-2">
      <div
        role="group"
        aria-label={label}
        aria-describedby={error ? errorId : undefined}
        className="flex flex-wrap gap-2"
      >
        {chips.map((chip) => (
          <FilterChip
            key={chip.key}
            pressed={chip.fixed || shown.includes(chip.key)}
            disabled={chip.fixed || pending}
            onClick={() => toggle(chip.key)}
          >
            {chip.label}
          </FilterChip>
        ))}
      </div>
      <FieldError id={errorId}>{error ?? undefined}</FieldError>
    </div>
  );
}
