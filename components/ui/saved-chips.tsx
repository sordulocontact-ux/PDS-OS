"use client";

import { useId, useOptimistic, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { FilterChip } from "@/components/ui/filter-chip";
import { Input } from "@/components/ui/input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { WriteResult } from "@/lib/utils/write-result";

export type SavedChip = {
  key: string;
  label: string;
  // Always chosen, never changed (Mix final, Master final).
  fixed?: boolean;
};

/**
 * Several things chosen among a few, all in sight as chips (the Brief du
 * Master's deliverables and formats, a Fiche's formats and platforms): a
 * click chooses or drops one, saved at once (`onChange` gets the keys
 * chosen, in the order of `chips`), the code's refusal in red under them.
 * The chip shows its new state before the answer. `other`: a last chip
 * (« Autre ») opens a field for a choice of one's own, added on Entrée or
 * when it is left; it then shows as a chip (the caller lists it in `chips`).
 * `readOnly`: the chosen ones, written in a line.
 */
export function SavedChips({
  id,
  label,
  chips,
  chosen,
  onChange,
  doneMessage,
  other,
  describedBy,
  readOnly = false,
}: {
  // On the group: where a refused validation leads the focus.
  id?: string;
  label: string;
  chips: SavedChip[];
  chosen: readonly string[];
  onChange: (keys: string[]) => Promise<WriteResult>;
  doneMessage: string;
  // « Autre », and what its field says (« Autre format »).
  other?: { chip: string; field: string; maxLength?: number };
  describedBy?: string;
  readOnly?: boolean;
}) {
  const [shown, setShown] = useOptimistic(chosen);
  const [adding, setAdding] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(undefined, doneMessage);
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
  const save = (next: string[]) =>
    run(async () => {
      setShown(next);
      return onChange(next);
    });
  const toggle = (key: string) =>
    save(
      chips
        .filter((c) =>
          c.fixed
            ? true
            : c.key === key
              ? !shown.includes(key)
              : shown.includes(c.key),
        )
        .map((c) => c.key),
    );
  const add = () => {
    // One line keeps them all: its separators cannot be in a name.
    const text = (adding ?? "").trim().replace(/\s*[·;]\s*/g, " ");
    setAdding(null);
    if (text && !shown.includes(text)) save([...shown, text]);
  };
  return (
    <div className="flex flex-col gap-2">
      <div
        id={id}
        role="group"
        aria-label={label}
        aria-describedby={error ? errorId : describedBy}
        className="flex flex-wrap items-center gap-2"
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
        {other &&
          (adding === null ? (
            <FilterChip
              pressed={false}
              disabled={pending}
              onClick={() => setAdding("")}
            >
              {other.chip}
            </FilterChip>
          ) : (
            <Input
              autoFocus
              value={adding}
              maxLength={other.maxLength ?? 80}
              placeholder={other.field}
              aria-label={other.field}
              className="h-9 w-56"
              onChange={(e) => setAdding(e.target.value)}
              onBlur={add}
              onKeyDown={(e) => {
                if (e.key === "Escape") setAdding(null);
                if (e.key !== "Enter") return;
                e.preventDefault();
                // Leaving the field adds it, once.
                e.currentTarget.blur();
              }}
            />
          ))}
      </div>
      <FieldError id={errorId}>{error ?? undefined}</FieldError>
    </div>
  );
}
