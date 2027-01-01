"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { Textarea } from "@/components/ui/textarea";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { WriteResult } from "@/lib/utils/write-result";

/**
 * A text always in its zone (Sacha, 21/12/2026: the Brief du Master, then
 * the Fiche of a content): written where it reads, saved when the zone is
 * left and the text has changed (`onSave` gets it trimmed, empty to clear
 * it; `doneMessage` in a toast), the code's refusal in red under it. `value`
 * is what the record keeps: when it changes elsewhere (an answer added), the
 * zone follows it, and a zone emptied shows it again when the record still
 * proposes one. `invalid` + `describedBy`: a required text missing after a
 * refused validation (its reason is written by the row). `readOnly`: the
 * text alone.
 */
export function SavedTextArea({
  id,
  label,
  value,
  onSave,
  doneMessage,
  placeholder,
  maxLength = 2000,
  rows = 3,
  invalid = false,
  describedBy,
  readOnly = false,
}: {
  id: string;
  label: string;
  value: string;
  onSave: (text: string) => Promise<WriteResult>;
  doneMessage: string;
  placeholder?: string;
  maxLength?: number;
  // 1: a line that grows with its text, as high as the fields beside it.
  rows?: number;
  invalid?: boolean;
  describedBy?: string;
  readOnly?: boolean;
}) {
  // What was typed, kept while the record still holds the value it started from.
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    null,
  );
  const { error, run } = useWriteSubmit(
    () => setDraft((d) => (d && !d.text.trim() ? null : d)),
    doneMessage,
  );
  if (readOnly)
    return (
      <p
        id={id}
        className="text-sm whitespace-pre-line text-[color:var(--text-primary)]"
      >
        {value || "–"}
      </p>
    );
  const own = draft !== null && draft.base === value;
  const text = own ? draft.text : value;
  // Said of what was typed: gone once the record holds another value.
  const refusal = own ? error : null;
  const errorId = `${id}-refusal`;
  return (
    <div className="flex flex-col gap-1.5">
      <Textarea
        id={id}
        aria-label={label}
        aria-invalid={invalid || Boolean(refusal) || undefined}
        aria-describedby={refusal ? errorId : describedBy}
        value={text}
        rows={rows}
        className={rows === 1 ? "min-h-10 resize-none" : undefined}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => setDraft({ base: value, text: e.target.value })}
        onBlur={() => {
          if (text.trim() !== value.trim()) run(() => onSave(text.trim()));
        }}
      />
      <FieldError id={errorId}>{refusal ?? undefined}</FieldError>
    </div>
  );
}
