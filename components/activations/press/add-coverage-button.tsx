"use client";

import { useState, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { IconNewspaper } from "@/components/icons/newspaper";
import { OptionSelect } from "@/components/projects/option-select";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FactSlot } from "@/components/ui/fact-card";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { COVERAGE_TYPES, type CoverageType } from "@/lib/activations/model";
import { declareCoverage } from "@/lib/activations/press/coverage-actions";
import { activationPress } from "@/lib/i18n/fr/activation-press";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { activationPress, dialogs };

const t = fr.activationPress.coverage;

/**
 * « Ajouter une retombée » (Sacha, 07/12/2026, proto ptMesurer): an empty
 * slot that opens a small form — the media among those of the campaign, the
 * type, the date, the link if any. What is missing is said once, after a
 * try: « Dites le média, le type et la date. ».
 */
export function AddCoverageButton({
  projectId,
  activationId,
  media,
  today,
  error: outer,
}: {
  projectId: string;
  activationId: string;
  // The media of the campaign (its targets).
  media: { targetId: string; name: string }[];
  // Proposed as the coverage's date (proto: today), corrigible.
  today: string;
  // Said in the slot after a closing refused (« Ajoutez au moins une
  // retombée. »).
  error?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<CoverageType | null>(null);
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(() => setOpen(false), t.added);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const targetId = String(data.get("media") ?? "");
    const on = String(data.get("on") ?? "");
    if (!targetId || !type || !on) return setMissing(true);
    setMissing(false);
    run(() =>
      declareCoverage({
        projectId,
        activationId,
        targetId,
        type,
        on,
        url: String(data.get("url") ?? "").trim(),
      }),
    );
  }
  return (
    <>
      <FactSlot
        label={t.slotLabel}
        icon={IconNewspaper}
        actionText={t.add}
        emptyLabel={t.addEmpty}
        error={outer}
        className="min-h-0"
        onClick={() => {
          setMissing(false);
          setOpen(true);
        }}
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.add}
        closeLabel={fr.dialogs.close}
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <OptionSelect
            name="media"
            label={t.media}
            required
            items={Object.fromEntries(media.map((m) => [m.targetId, m.name]))}
            defaultValue={media.length === 1 ? media[0].targetId : null}
          />
          <ChipChoice
            name="type"
            legend={t.type}
            required
            options={COVERAGE_TYPES.map((k) => ({ value: k, label: t.types[k] }))}
            value={type}
            onChange={setType}
          />
          <Field
            name="on"
            type="date"
            label={t.date}
            defaultValue={today}
            required
          />
          <Field name="url" type="url" label={t.link} placeholder="https://…" />
          {(missing || error) && (
            <FormMessage kind="error">{missing ? t.missing : error}</FormMessage>
          )}
          <DialogFormActions
            pending={pending}
            submitLabel={t.add}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </>
  );
}
