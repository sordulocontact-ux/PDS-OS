"use client";

import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveBriefConstraints } from "@/lib/framing/actions/brief-form";
import {
  answerDate,
  answerMoney,
  answerText,
} from "@/lib/framing/actions/questions";
import type { BriefField } from "@/lib/framing/brief-form";
import type { ActionResult } from "@/lib/framing/result";
import { framing } from "@/lib/i18n/fr/framing";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";

const fr = { framing, framingBrief };
const t = fr.framingBrief.edit;

export type EditorProps = {
  projectId: string;
  field: BriefField;
  onDone: () => void;
  // « Annuler » beside « Enregistrer » (the card goes back to its value).
  onCancel?: () => void;
};

/** A save from an editor: its error said under it, closed when done. */
export function useEditorSave(onDone: () => void) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const save = (action: () => Promise<ActionResult>) =>
    start(async () => {
      setError(null);
      const result = await action();
      if (result.ok) onDone();
      else setError(fr.framing.errors[result.error] ?? t.failed);
    });
  return { pending, error, setError, save };
}

/** « Annuler » and « Enregistrer », what failed above them. */
export function EditorActions({
  pending,
  error,
  onSave,
  onCancel,
  extra,
}: {
  pending: boolean;
  error: string | null;
  onSave: () => void;
  onCancel?: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <FormMessage kind="error">{error}</FormMessage>
      <div className="flex flex-wrap justify-end gap-2">
        {extra}
        {onCancel && (
          <Button size="sm" variant="outline" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        <Button
          size="sm"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={onSave}
        >
          {t.save}
        </Button>
      </div>
    </div>
  );
}

export const fieldId = (key: string) => `brief-edit-${key}`;

/** A sentence: the objective, the priority, the constraints. */
export function TextEditor({
  projectId,
  field,
  onDone,
  onCancel,
}: EditorProps) {
  const initial = field.editor.kind === "text" ? field.editor.value : "";
  const [value, setValue] = useState(initial);
  const { pending, error, setError, save } = useEditorSave(onDone);
  const submit = () => {
    const text = value.trim();
    if (field.key === "calendar_constraints")
      return save(() => saveBriefConstraints(projectId, text));
    if (!text) return setError(field.error ?? fr.framing.errors.invalid_input);
    save(() => answerText(projectId, field.key, text));
  };
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={fieldId(field.key)}>{field.label}</Label>
      <Textarea
        id={fieldId(field.key)}
        value={value}
        rows={2}
        maxLength={2000}
        autoFocus
        aria-invalid={Boolean(error) || undefined}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />
      <EditorActions
        pending={pending}
        error={error}
        onSave={submit}
        onCancel={onCancel}
      />
    </div>
  );
}

/** The release date, chosen by a person (never parsed by PO). */
export function DateEditor({
  projectId,
  field,
  onDone,
  onCancel,
}: EditorProps) {
  const initial =
    field.editor.kind === "date" ? (field.editor.value ?? "") : "";
  const [value, setValue] = useState(initial);
  const { pending, error, setError, save } = useEditorSave(onDone);
  const submit = () =>
    value
      ? save(() => answerDate(projectId, field.key, value))
      : setError(field.error ?? fr.framing.errors.invalid_input);
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={fieldId(field.key)}>{field.label}</Label>
      <Input
        id={fieldId(field.key)}
        type="date"
        value={value}
        autoFocus
        className="max-w-56"
        aria-invalid={Boolean(error) || undefined}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
      />
      <EditorActions
        pending={pending}
        error={error}
        onSave={submit}
        onCancel={onCancel}
      />
    </div>
  );
}

/** The budget, in euros HT. */
export function MoneyEditor({
  projectId,
  field,
  onDone,
  onCancel,
}: EditorProps) {
  const cents = field.editor.kind === "money" ? field.editor.cents : null;
  const [value, setValue] = useState(
    cents === null ? "" : String(Math.round(cents / 100)),
  );
  const { pending, error, setError, save } = useEditorSave(onDone);
  const submit = () =>
    value.trim()
      ? save(() => answerMoney(projectId, field.key, value))
      : setError(field.error ?? fr.framing.errors.invalid_input);
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={fieldId(field.key)}>{field.label}</Label>
      <span className="flex items-center gap-2">
        <Input
          id={fieldId(field.key)}
          inputMode="decimal"
          value={value}
          autoFocus
          className="max-w-48 tabular-nums"
          aria-invalid={Boolean(error) || undefined}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <span className="text-[color:var(--text-secondary)]">{t.eurosHt}</span>
      </span>
      <EditorActions
        pending={pending}
        error={error}
        onSave={submit}
        onCancel={onCancel}
      />
    </div>
  );
}
