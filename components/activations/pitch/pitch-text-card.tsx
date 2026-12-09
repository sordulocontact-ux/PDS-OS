"use client";

import { IconTextTool2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { Textarea } from "@/components/ui/textarea";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { savePitchText } from "@/lib/activations/pitch/actions";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";

import { usePitchTried } from "./pitch-tried";

const fr = { activationPitch };

const t = fr.activationPitch.prepare;

/**
 * « Texte du pitch * » (proto prepPitch): an empty slot « Raconter le titre
 * en quelques phrases », red with its reason after a launch tried; opened
 * in place (Annuler / Enregistrer); written, a card read in full with its
 * pencil while the campaign is prepared.
 */
export function PitchTextCard({
  projectId,
  activationId,
  body,
  editable,
}: {
  projectId: string;
  activationId: string;
  body: string | null;
  editable: boolean;
}) {
  const { tried } = usePitchTried();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(body ?? "");
  const { pending, error, run } = useWriteSubmit(
    () => setOpen(false),
    `${t.saved}.`,
  );
  if (open)
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-[color:var(--selection)] bg-card p-4 @md:col-span-2 @3xl:col-span-2">
        <label
          htmlFor="pitch-text"
          className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]"
        >
          <IconTextTool2 aria-hidden className="size-4" />
          {t.text} *
        </label>
        <Textarea
          id="pitch-text"
          autoFocus
          rows={5}
          maxLength={20000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        />
        {error && <span className="text-body-sm text-error">{error}</span>}
        <span className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            {t.cancel}
          </Button>
          <Button
            size="sm"
            disabled={pending}
            onClick={() =>
              run(() => savePitchText({ projectId, activationId, body: draft }))
            }
          >
            {t.save}
          </Button>
        </span>
      </div>
    );
  if (body)
    return (
      <FactCard
        label={t.text}
        icon={IconTextTool2}
        value={body}
        prose
        className="@md:col-span-2 @3xl:col-span-2"
        onEdit={editable ? () => setOpen(true) : undefined}
        editLabel={t.edit}
      />
    );
  if (!editable) return null;
  return (
    <FactSlot
      id="pitch-text-slot"
      label={`${t.text} *`}
      icon={IconTextTool2}
      actionText={t.textSlot}
      emptyLabel={t.textSlot}
      error={tried ? t.textMissing : null}
      className="@md:col-span-2 @3xl:col-span-2"
      onClick={() => setOpen(true)}
    />
  );
}
