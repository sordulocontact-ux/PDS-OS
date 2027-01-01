"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { parseEurosToCents } from "@/lib/projects/schemas";
import { amountInput } from "@/lib/utils/money";
import type { WriteResult } from "@/lib/utils/write-result";

/**
 * One amount in euros always in its field (the rates of the Brief du Master,
 * the budget of a Fiche), saved when the field is left and its text changed.
 * `saved`: what the record keeps; `shown`: what the field starts with, else
 * the same (a rate or a budget known elsewhere).
 */
export function SavedAmount({
  id,
  label,
  hideLabel = false,
  saved,
  shown = saved,
  readOnly = false,
  invalidMessage,
  doneMessage,
  onSave,
}: {
  id: string;
  label: string;
  // The row already says it.
  hideLabel?: boolean;
  saved: number | null;
  shown?: number | null;
  readOnly?: boolean;
  invalidMessage: string;
  doneMessage: string;
  onSave: (cents: number | null) => Promise<WriteResult>;
}) {
  const initial = shown === null ? "" : amountInput(shown);
  const [draft, setDraft] = useState<{ base: number | null; text: string }>({
    base: saved,
    text: initial,
  });
  const [invalid, setInvalid] = useState(false);
  const { error, run } = useWriteSubmit(undefined, doneMessage);
  // The record changed since (this amount saved): the field follows it.
  const text = draft.base === saved ? draft.text : initial;
  return (
    <Field
      id={id}
      name={id}
      label={label}
      hideLabel={hideLabel}
      suffix="€"
      inputMode="decimal"
      value={text}
      readOnly={readOnly}
      error={invalid ? invalidMessage : (error ?? undefined)}
      onChange={(e) => {
        setInvalid(false);
        setDraft({ base: saved, text: e.target.value });
      }}
      onBlur={() => {
        if (text === initial) return;
        const cents = parseEurosToCents(text);
        if (cents === undefined) return setInvalid(true);
        run(() => onSave(cents));
      }}
    />
  );
}
