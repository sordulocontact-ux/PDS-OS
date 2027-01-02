"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { Input } from "@/components/ui/input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { WriteResult } from "@/lib/utils/write-result";
import { cn } from "@/lib/utils";

/** A field laid in a table's cell, as in a spreadsheet: plain text until it
 * is pointed at or focused (the breakdown of a budget). */
export const cellInputClass =
  "h-9 rounded-md border-transparent bg-transparent px-2 font-medium hover:border-input focus-visible:bg-card dark:focus-visible:bg-card";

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
  cell = false,
  refused,
  onEnter,
  className,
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
  // In a table's cell (`cellInputClass`): the whole text is selected when it
  // is entered, as a cell of a spreadsheet.
  cell?: boolean;
  // A text refused elsewhere than here (one line of a pasted list): shown in
  // the field with its reason, until it is corrected. Give the field a `key`
  // that changes with it.
  refused?: { text: string; error: string };
  // After Entrée has saved: where the focus goes (the next line's field).
  onEnter?: () => void;
  className?: string;
} & Pick<
  React.ComponentProps<"input">,
  | "placeholder"
  | "maxLength"
  | "type"
  | "inputMode"
  | "autoFocus"
  | "onPaste"
>) {
  // What was typed, kept while the record still holds the value it started
  // from (the same rule as SavedTextArea).
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    refused ? { base: value, text: refused.text } : null,
  );
  const { error, setError, run } = useWriteSubmit(undefined, doneMessage);
  const own = draft !== null && draft.base === value;
  const text = own ? draft.text : value;
  const refusal =
    (own ? error : null) ??
    (own && refused?.text === text ? refused.error : missing);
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
        className={cn(cell ? cellInputClass : "h-10", className)}
        onFocus={cell ? (e) => e.currentTarget.select() : undefined}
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
          onEnter?.();
        }}
      />
      <FieldError id={errorId}>{refusal}</FieldError>
    </div>
  );
}
