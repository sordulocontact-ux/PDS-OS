"use client";

import type { ComponentType } from "react";
import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { cn } from "@/lib/utils";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { masterBrief };

const t = fr.masterBrief.cards;

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export type CardEdit = {
  kind: "text" | "line" | "number";
  // What the field starts from (the value, else a proposal of PDS OS).
  value: string;
  onSave: (value: string) => Promise<WriteResult>;
};

/**
 * One fact of the Brief du master as a card (audit Master du 04/12/2026,
 * M-G1: seven piles of « libellé | valeur » rows; Briefs validated in cards
 * on 04/12): its icon and label, its value, where it comes from behind ⓘ
 * (`info`). Empty: a dashed place that says what to put there (`slot`).
 * For whoever edits, a click opens the field in the card, across the grid:
 * Entrée saves (⌘ Entrée for a text), Échap or « Annuler » goes back.
 * `open` / `onOpen`: opened from outside (« + Ajouter »). Red with its
 * reason after « Enregistrer le Brief » was refused (`error`).
 */
export function BriefFactCard({
  id,
  label,
  icon,
  value,
  slot,
  info,
  edit,
  error,
  wide = false,
  open: openFrom,
  onOpen,
  children,
}: {
  id?: string;
  label: string;
  icon?: Icon;
  value: React.ReactNode | null;
  // « Écrire la direction »: the slot's words when the value is empty.
  slot?: string;
  info?: string | null;
  edit?: CardEdit | null;
  error?: string | null;
  wide?: boolean;
  open?: boolean;
  onOpen?: (open: boolean) => void;
  // An editor of its own (the deliverables' chips) instead of a field.
  children?: (close: () => void) => React.ReactNode;
}) {
  const [own, setOwn] = useState(false);
  const open = openFrom ?? own;
  const setOpen = (next: boolean) => (onOpen ? onOpen(next) : setOwn(next));
  const editable = Boolean(edit || children);
  if (open && editable)
    return (
      <div
        id={id}
        className="col-span-full flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--selection)] bg-card p-4"
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }}
      >
        {children ? (
          children(() => setOpen(false))
        ) : (
          <CardField label={label} edit={edit!} onDone={() => setOpen(false)} />
        )}
      </div>
    );
  if (value === null || value === "")
    return (
      <FactSlot
        id={id}
        label={label}
        icon={icon}
        actionText={slot ?? label}
        emptyLabel={t.empty}
        error={error}
        className={cn(wide && "col-span-full")}
        onClick={editable ? () => setOpen(true) : undefined}
      />
    );
  return (
    <FactCard
      id={id}
      label={label}
      icon={icon}
      value={value}
      prose={wide}
      className={cn(wide && "col-span-full")}
      badge={
        info ? <FactSourceHint label={info} inert={editable} /> : undefined
      }
      error={error}
      onClick={editable ? () => setOpen(true) : undefined}
      actionLabel={editable ? t.edit(label) : undefined}
    />
  );
}

/** The field of an opened card, « Annuler » and « Enregistrer » under it. */
function CardField({
  label,
  edit,
  onDone,
}: {
  label: string;
  edit: CardEdit;
  onDone: () => void;
}) {
  const [value, setValue] = useState(edit.value);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fieldId = `brief-card-${label}`;
  const save = () =>
    start(async () => {
      setError(null);
      const result = await edit.onSave(value.trim());
      if (!result.ok) return setError(result.error);
      toast.success(t.saved);
      onDone();
    });
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={fieldId}>{label}</Label>
      {edit.kind === "text" ? (
        <Textarea
          id={fieldId}
          value={value}
          rows={3}
          maxLength={4000}
          autoFocus
          aria-invalid={Boolean(error) || undefined}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              save();
            }
          }}
        />
      ) : (
        <Input
          id={fieldId}
          value={value}
          inputMode={edit.kind === "number" ? "decimal" : undefined}
          autoFocus
          aria-invalid={Boolean(error) || undefined}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              save();
            }
          }}
        />
      )}
      <FormMessage kind="error">{error}</FormMessage>
      <div className="flex flex-wrap justify-end gap-2">
        <Button size="sm" variant="outline" onClick={onDone}>
          {t.cancel}
        </Button>
        <Button
          size="sm"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={save}
        >
          {t.save}
        </Button>
      </div>
    </div>
  );
}
