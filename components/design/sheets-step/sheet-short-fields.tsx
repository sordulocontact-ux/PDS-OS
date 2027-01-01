"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { parseDuration } from "@/lib/design/sheet-fields";
import { durationText } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import type { SheetControlProps } from "./sheet-control";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/** A day, saved once picked (or typed); refused, the field shows the saved
 * day again with the reason. */
export function SheetDate({
  id,
  field: f,
  save,
  invalid,
  describedBy,
  max,
}: SheetControlProps & { max: string | null }) {
  const value = typeof f.value === "string" ? f.value : "";
  const [picked, setPicked] = useState<{ base: string; day: string } | null>(
    null,
  );
  const { error, run } = useWriteSubmit(undefined, t.saved);
  const refusal = `${id}-refusal`;
  return (
    <div className="flex w-48 flex-col gap-1.5">
      <DatePicker
        id={id}
        value={picked && picked.base === value ? picked.day : value}
        max={max ?? undefined}
        aria-required={f.required}
        aria-invalid={invalid || Boolean(error) || undefined}
        aria-describedby={error ? refusal : describedBy}
        className="h-10 tabular-nums"
        onChange={(e) => {
          const day = e.target.value;
          if (!day || day === value) return;
          setPicked({ base: value, day });
          run(async () => {
            const result = await save(day);
            if (!result.ok) setPicked(null);
            return result;
          });
        }}
      />
      <FieldError id={refusal}>{error ?? undefined}</FieldError>
    </div>
  );
}

/** A duration as people say it (« 3 min », « 0:45 »), saved when left. */
export function SheetDuration({
  id,
  field: f,
  save,
  invalid,
  describedBy,
}: SheetControlProps) {
  const value = f.value ? durationText(Number(f.value)) : "";
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    null,
  );
  const { error, setError, run } = useWriteSubmit(
    () => setDraft(null),
    t.saved,
  );
  const text = draft && draft.base === value ? draft.text : value;
  const refusal = `${id}-refusal`;
  const leave = () => {
    if (text.trim() === value) return;
    if (text.trim() && parseDuration(text) === null)
      return setError(t.durationError);
    run(() => save(text.trim() || null));
  };
  return (
    <div className="flex w-48 flex-col gap-1.5">
      <Input
        id={id}
        value={text}
        maxLength={20}
        placeholder={t.durationHint}
        aria-required={f.required}
        aria-invalid={invalid || Boolean(error) || undefined}
        aria-describedby={error ? refusal : describedBy}
        className="h-10"
        onChange={(e) => {
          setError(null);
          setDraft({ base: value, text: e.target.value });
        }}
        onBlur={leave}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          e.currentTarget.blur();
        }}
      />
      <FieldError id={refusal}>{error ?? undefined}</FieldError>
    </div>
  );
}
