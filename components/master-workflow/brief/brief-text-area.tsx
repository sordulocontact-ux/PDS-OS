"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { Textarea } from "@/components/ui/textarea";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { masterBrief };

const t = fr.masterBrief;

/**
 * A text of the Brief, always a text zone (Sacha, 21/12/2026): written
 * where it reads, saved when the zone is left and the text has changed
 * (`onSave` gets it trimmed, empty to clear it), the code's refusal in red
 * under it. `value` is what the Brief keeps: when it changes elsewhere (an
 * answer added), the zone follows it. `invalid` + `describedBy`: a required
 * text missing after a refused « Enregistrer le Brief » (its reason is
 * written by the row). `readOnly`: the text alone.
 */
export function BriefTextArea({
  id,
  label,
  value,
  onSave,
  placeholder,
  invalid = false,
  describedBy,
  readOnly = false,
}: {
  id: string;
  label: string;
  value: string;
  onSave: (text: string) => Promise<WriteResult>;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  readOnly?: boolean;
}) {
  // What was typed, kept while the Brief still holds the value it started from.
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    null,
  );
  const { error, run } = useWriteSubmit(undefined, t.changed);
  if (readOnly)
    return (
      <p
        id={id}
        className="text-sm whitespace-pre-line text-[color:var(--text-primary)]"
      >
        {value || "–"}
      </p>
    );
  const text = draft && draft.base === value ? draft.text : value;
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <Textarea
        id={id}
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={error ? errorId : describedBy}
        value={text}
        rows={3}
        maxLength={2000}
        placeholder={placeholder}
        onChange={(e) => setDraft({ base: value, text: e.target.value })}
        onBlur={() => {
          if (text.trim() !== value.trim()) run(() => onSave(text.trim()));
        }}
      />
      <FieldError id={errorId}>{error ?? undefined}</FieldError>
    </div>
  );
}
