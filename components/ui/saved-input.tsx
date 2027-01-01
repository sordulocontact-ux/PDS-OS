"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { Input } from "@/components/ui/input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { WriteResult } from "@/lib/utils/write-result";

/**
 * One line of text always in its field, saved when it is left or on Entrée
 * if it changed (the sibling of SavedTextArea; the release plan's link, its
 * placements' and phases' names, 01/01/2027). `onSave` gets it trimmed; a
 * refusal keeps what was typed, said in red under it.
 */
export function SavedInput({
  id,
  label,
  value,
  onSave,
  doneMessage,
  missing,
  ...input
}: {
  id: string;
  // Read aloud; the row or the placeholder says it on screen.
  label: string;
  value: string;
  onSave: (text: string) => Promise<WriteResult>;
  doneMessage: string;
  // Required by what else is on its line (a phase's text with no name yet):
  // in red until it is filled.
  missing?: string;
} & Pick<
  React.ComponentProps<"input">,
  "placeholder" | "maxLength" | "type" | "inputMode" | "autoFocus"
>) {
  // What was typed, kept while the record still holds the value it started
  // from (the same rule as SavedTextArea).
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    null,
  );
  const { error, setError, run } = useWriteSubmit(undefined, doneMessage);
  const own = draft !== null && draft.base === value;
  const text = own ? draft.text : value;
  const refusal = (own ? error : null) ?? missing;
  const errorId = `${id}-refusal`;
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <Input
        {...input}
        id={id}
        aria-label={label}
        aria-invalid={refusal ? true : undefined}
        aria-describedby={refusal ? errorId : undefined}
        value={text}
        autoComplete="off"
        className="h-10"
        onChange={(e) => {
          setError(null);
          setDraft({ base: value, text: e.target.value });
        }}
        onBlur={() => {
          if (text.trim() !== value.trim()) run(() => onSave(text.trim()));
        }}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          e.currentTarget.blur();
        }}
      />
      <FieldError id={errorId}>{refusal}</FieldError>
    </div>
  );
}
