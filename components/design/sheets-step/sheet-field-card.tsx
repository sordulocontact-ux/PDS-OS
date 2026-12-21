"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { SheetFieldEditor } from "@/components/design/sheets-step/sheet-field-editor";
import { Button } from "@/components/ui/button";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { saveSheetField } from "@/lib/design/actions/sheet-step";
import type { SheetFieldView } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { cn } from "@/lib/utils";

import { useSheetErrors } from "./sheet-errors";
import { SHEET_ICONS } from "./sheet-icons";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * One field of a Fiche as a card (intention « Planche », audit du parcours
 * Marketing, 04/12/2026): written or proposed, a card with its icon, its
 * source behind an ⓘ (the Brief créatif's tone, the Brief de sortie's
 * budget); empty, a dashed slot that says what to put (« + Choisir la
 * durée »), red with its reason only once « Envoyer » was tried. A click
 * opens the field in the card: Entrée saves (but in a long text), Échap
 * cancels. For whoever only reads, the card; nothing when empty.
 */
export function SheetFieldCard({
  projectId,
  sheetId,
  field: f,
  editable,
  slotText,
  startOpen = false,
  onClose,
  className,
}: {
  projectId: string;
  sheetId: string;
  field: SheetFieldView;
  editable: boolean;
  // In place of the field's own slot words (« Choisir une date avant le
  // 22/01 »).
  slotText?: string;
  // Opened at once (a field added by « + Ajouter »).
  startOpen?: boolean;
  onClose?: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(startOpen);
  const [draft, setDraft] = useState(f.value);
  const close = () => {
    setOpen(false);
    onClose?.();
  };
  const { pending, error, setError, run } = useWriteSubmit(close, t.saved);
  const shown = useSheetErrors().shown.has(f.key);
  const Icon = SHEET_ICONS[f.key];
  const id = `sf-${sheetId}-${f.key}`;
  const save = () =>
    run(() => saveSheetField({ projectId, sheetId, key: f.key, value: draft }));
  const start = () => {
    setError(null);
    setDraft(f.value);
    setOpen(true);
  };
  if (open)
    return (
      <div
        id={`${id}-open`}
        className={cn(
          "flex min-w-0 flex-col gap-2 rounded-xl border border-[color:var(--selection)] bg-card p-4",
          className,
        )}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
          if (e.key === "Enter" && !e.shiftKey && f.type !== "long") {
            e.preventDefault();
            save();
          }
        }}
      >
        <label
          id={`${id}-label`}
          htmlFor={id}
          className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]"
        >
          <Icon aria-hidden className="size-4 shrink-0" />
          {f.required ? `${f.label} *` : f.label}
        </label>
        <SheetFieldEditor
          id={id}
          type={f.type}
          value={draft}
          onChange={setDraft}
          invalid={Boolean(error)}
        />
        <FieldError id={`${id}-error`}>{error ?? undefined}</FieldError>
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={close}>
            {t.cancel}
          </Button>
          <Button
            size="sm"
            aria-busy={pending || undefined}
            onClick={() => !pending && save()}
          >
            {t.save}
          </Button>
        </div>
      </div>
    );
  if (!f.text) {
    if (!editable) return null;
    return (
      <FactSlot
        id={`sheet-missing-${sheetId}-${f.key}`}
        label={f.required ? `${f.label} *` : f.label}
        icon={Icon}
        actionText={slotText ?? t.cards.slots[f.key]}
        emptyLabel={t.cards.readOnlyEmpty}
        error={shown && f.required ? t.cards.errors[f.key] : null}
        onClick={start}
        className={className}
      />
    );
  }
  return (
    <FactCard
      label={f.label}
      icon={Icon}
      value={f.text}
      prose={f.type === "long" || f.key === "concept"}
      badge={f.source ? <FactSourceHint label={f.source} /> : undefined}
      onEdit={editable ? start : undefined}
      editLabel={editable ? t.cards.editLabel(f.label) : undefined}
      className={className}
    />
  );
}
