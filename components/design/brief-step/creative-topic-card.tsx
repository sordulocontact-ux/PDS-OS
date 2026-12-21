"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { Textarea } from "@/components/ui/textarea";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  reviewDesignIntention,
  saveDesignIntention,
} from "@/lib/design/actions/intentions";
import type { DesignTopic } from "@/lib/design/intentions";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { cn } from "@/lib/utils";

import { TOPIC_ICONS } from "./creative-icons";

const fr = { designSteps };

const t = fr.designSteps.creativeBrief;

export type BriefTopic = {
  topic: DesignTopic;
  required: boolean;
  // The confirmed intentions of the direction on this topic, joined.
  value: string | null;
  // PO's proposals from the exchange, to keep or set aside (the quote in
  // the ⓘ).
  proposals: { id: string; value: string; quote: string | null }[];
};

/**
 * One topic of the Brief créatif as a card (Intention, Ton; Palette, Ce
 * qu'on évite behind « + Ajouter »): written, a card; empty and expected, a
 * dashed slot red with its reason once « Envoyer » was tried; a click
 * opens it in place. An exchange's proposals land on their card, « À
 * vérifier », kept or set aside one by one (the quote behind an ⓘ).
 */
export function CreativeTopicCard({
  projectId,
  topic: x,
  editable,
  error,
  startOpen = false,
  onClose,
}: {
  projectId: string;
  topic: BriefTopic;
  editable: boolean;
  error: string | null;
  startOpen?: boolean;
  onClose?: () => void;
}) {
  const [open, setOpen] = useState(startOpen);
  const [text, setText] = useState(x.value ?? "");
  const close = () => {
    setOpen(false);
    onClose?.();
  };
  const save = useWriteSubmit(close, fr.designSteps.sheets.saved);
  const review = useWriteSubmit(undefined, "");
  const Icon = TOPIC_ICONS[x.topic];
  const label = t.labels[x.topic];
  const id = `creative-${x.topic}`;
  if (open)
    return (
      <div
        id={`${id}-open`}
        className="flex min-w-0 flex-col gap-2 rounded-xl border border-[color:var(--selection)] bg-card p-4 @3xl:col-span-2"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
      >
        <label
          htmlFor={id}
          className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]"
        >
          <Icon aria-hidden className="size-4 shrink-0" />
          {x.required ? `${label} *` : label}
        </label>
        <Textarea
          id={id}
          autoFocus
          rows={3}
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <FieldError id={`${id}-error`}>{save.error ?? undefined}</FieldError>
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={close}>
            {fr.designSteps.sheets.cancel}
          </Button>
          <Button
            size="sm"
            aria-busy={save.pending || undefined}
            onClick={() =>
              !save.pending &&
              save.run(() =>
                saveDesignIntention(projectId, null, x.topic, text, {
                  choices: [],
                  other: null,
                }),
              )
            }
          >
            {fr.designSteps.sheets.save}
          </Button>
        </div>
      </div>
    );
  const proposals = x.proposals.length > 0 && (
    <span className="flex flex-col gap-2 pt-1">
      {x.proposals.map((p) => (
        <span
          key={p.id}
          className="flex flex-col gap-1.5 rounded-lg bg-[var(--surface-soft)] p-2.5"
        >
          <span className="flex items-center gap-1.5 text-caption text-[color:var(--tone-warning-fg)]">
            {t.toCheck}
            {p.quote && <FactSourceHint label={`« ${p.quote} »`} />}
          </span>
          <span className="text-body-sm">{p.value}</span>
          {editable && (
            <span className="flex gap-2">
              <Button
                size="xs"
                variant="outline"
                disabled={review.pending}
                onClick={() =>
                  review.run(
                    () =>
                      reviewDesignIntention(p.id, projectId, true, {
                        kind: "direction",
                      }),
                    t.kept,
                  )
                }
              >
                {t.keep}
              </Button>
              <Button
                size="xs"
                variant="ghost"
                disabled={review.pending}
                onClick={() =>
                  review.run(
                    () => reviewDesignIntention(p.id, projectId, false),
                    t.discarded,
                  )
                }
              >
                {t.discard}
              </Button>
            </span>
          )}
        </span>
      ))}
    </span>
  );
  if (!x.value)
    return (
      <div className={cn("flex min-w-0 flex-col gap-2 @3xl:col-span-2")}>
        <FactSlot
          id={`creative-missing-${x.topic}`}
          label={x.required ? `${label} *` : label}
          icon={Icon}
          actionText={t.slots[x.topic]}
          emptyLabel={fr.designSteps.sheets.cards.readOnlyEmpty}
          error={error}
          onClick={
            editable
              ? () => {
                  setText("");
                  setOpen(true);
                }
              : undefined
          }
        />
        {proposals}
      </div>
    );
  return (
    <FactCard
      label={label}
      icon={Icon}
      value={x.value}
      prose
      note={proposals || undefined}
      onEdit={
        editable
          ? () => {
              setText(x.value ?? "");
              setOpen(true);
            }
          : undefined
      }
      editLabel={
        editable ? fr.designSteps.sheets.cards.editLabel(label) : undefined
      }
      className="@3xl:col-span-2"
    />
  );
}
