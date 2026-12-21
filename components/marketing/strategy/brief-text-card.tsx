"use client";

import { IconUsers2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { IconCompass } from "@/components/icons";
import { bulletItems } from "@/components/ui/bullet-items";
import { BulletText } from "@/components/ui/bullet-text";
import { Button } from "@/components/ui/button";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { Textarea } from "@/components/ui/textarea";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import { saveBriefText } from "@/lib/marketing/strategy/actions";

import { useBriefErrors } from "./brief-errors";

const t = marketingStrategy;

const FIELDS = {
  positioning: {
    label: t.facts.positioning,
    icon: IconCompass,
    slot: t.facts.slot.positioning,
    error: t.errors.positioning,
    missing: "positioning",
  },
  audiences: {
    label: t.facts.audience,
    icon: IconUsers2,
    slot: t.facts.slot.audience,
    error: t.errors.audience,
    missing: "audience",
  },
} as const;

/**
 * « Positionnement » or « Public » as a card of the Brief (the Planche):
 * empty, a dashed slot with its icon (« + Écrire le positionnement »), red
 * with its reason once « Envoyer » was tried; written, a card. A click opens
 * the field in the card: Entrée saves, Maj + Entrée goes to the line, Échap
 * cancels. For who only reads, the card.
 */
export function BriefTextCard({
  projectId,
  field,
  value,
  note,
  editable,
}: {
  projectId: string;
  field: keyof typeof FIELDS;
  value: string | null;
  // What the exchange said, under the value.
  note: string | null;
  editable: boolean;
}) {
  const f = FIELDS[field];
  const shown = useBriefErrors().shown.has(f.missing);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value ?? "");
  const { pending, error, run } = useWriteSubmit(
    () => setOpen(false),
    t.form.saved,
  );
  const id = `brief-${field}`;
  const start = () => {
    setText(value ?? "");
    setOpen(true);
  };
  const save = () => run(() => saveBriefText(projectId, field, text));
  if (open)
    return (
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[color:var(--selection)] bg-card p-4">
        <label
          htmlFor={id}
          className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]"
        >
          <f.icon aria-hidden className="size-4 shrink-0" />
          {f.label}*
        </label>
        <Textarea
          id={id}
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              save();
            }
            if (e.key === "Escape") {
              e.preventDefault();
              setOpen(false);
            }
          }}
        />
        {error && (
          <span className="text-xs font-medium text-error">{error}</span>
        )}
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
            {t.form.cancel}
          </Button>
          <Button
            size="sm"
            aria-busy={pending || undefined}
            onClick={() => !pending && save()}
          >
            {t.form.save}
          </Button>
        </div>
      </div>
    );
  if (!value)
    return (
      <FactSlot
        id={`brief-missing-${f.missing}`}
        label={editable ? `${f.label}*` : f.label}
        icon={f.icon}
        actionText={f.slot}
        emptyLabel={t.facts.toWrite}
        error={shown ? f.error : null}
        onClick={editable ? start : undefined}
      />
    );
  return (
    <FactCard
      label={f.label}
      icon={f.icon}
      value={<BulletText text={value} />}
      prose={bulletItems(value) !== null}
      note={
        note ? (
          <span className="text-[length:var(--type-micro)] text-[color:var(--text-tertiary)]">
            {note}
          </span>
        ) : undefined
      }
      onClick={editable ? start : undefined}
      actionLabel={editable ? t.facts.edit(f.label) : undefined}
    />
  );
}
