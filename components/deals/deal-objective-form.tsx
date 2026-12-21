"use client";

import { useState, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FieldError, FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { ObjectivePartyButton } from "@/components/deals/objective-party-button";
import { ObjectiveShares } from "@/components/deals/objective-shares";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  checkObjective,
  objectiveErrorCount,
  type DealObjective,
  type ObjectiveErrors,
  type ObjectiveInput,
  type ObjectiveStep,
} from "@/lib/deals/objective";
import { submitDealObjective } from "@/lib/deals/objective-actions";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { exactShare } from "@/lib/legal/splits/shares";
import { amountInput } from "@/lib/utils/money";

const t = dealObjective;

const labelClass =
  "text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]";

/** The form's values from a version (corrected or modified), else empty. */
function inputOf(from: DealObjective | null, credits: string): ObjectiveInput {
  return {
    pds: from
      ? { min: exactShare(from.pds.min), max: exactShare(from.pds.max) }
      : { min: "", max: "" },
    parties: (from?.parties ?? []).map((p) => ({
      contactId: p.contactId,
      name: p.name,
      role: p.role,
      min: exactShare(p.min),
      max: exactShare(p.max),
    })),
    advance: from?.advanceMaxCents ? "max" : "none",
    advanceMax: from?.advanceMaxCents ? amountInput(from.advanceMaxCents) : "",
    credits: from ? (from.credits ?? "") : credits,
    why: from?.why ?? "",
  };
}

// The first refused field, focused after a failed try.
function firstInvalid(errors: ObjectiveErrors): string | null {
  if (errors.pds || errors.split) return "objective-pds-min";
  const party = Object.keys(errors.parties ?? {})[0];
  if (party !== undefined) return `objective-party-${party}-min`;
  return errors.advance ? "objective-advance" : null;
}

/**
 * The negotiation objective's form (proto « Parcours d'un deal » v5,
 * validated by Sacha on 01/12/2026), laid in its card without a frame of its
 * own: « Part du master * » and its total, one row a party (PDS, the others
 * from the Réseau, the artist with the rest), « + Ajouter une partie »; then
 * the advance, the credits and why, each label above its field. Checked as
 * the database will, the refused fields in red after the first try only.
 */
export function DealObjectiveForm({
  dealId,
  step,
  initial,
  submitLabel,
  onDone,
  onCancel,
}: {
  dealId: string;
  step: ObjectiveStep;
  initial: DealObjective | null;
  submitLabel: string;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const [input, setInput] = useState(() =>
    inputOf(initial, step.defaultCredits),
  );
  const [tried, setTried] = useState(false);
  const { pending, error, run } = useWriteSubmit(onDone, t.done.sent);
  const checked = checkObjective(input);
  const errors: ObjectiveErrors =
    tried && "errors" in checked ? checked.errors : {};
  const missing = objectiveErrorCount(errors);
  const set = (patch: Partial<ObjectiveInput>) =>
    setInput((current) => ({ ...current, ...patch }));

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if ("errors" in checked) {
      const id = firstInvalid(checked.errors);
      if (id) document.getElementById(id)?.focus();
      return;
    }
    run(() => submitDealObjective(dealId, checked.payload));
  }

  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
      <div className="flex flex-col gap-2">
        <ObjectiveShares
          input={input}
          artist={step.artist}
          errors={errors}
          onChange={set}
        />
        {/* At its own size, as the proto v5 (not stretched by the column). */}
        <div className="self-start">
          <ObjectivePartyButton
            taken={input.parties.map((p) => p.contactId)}
            onAdd={(party) =>
              set({
                parties: [...input.parties, { ...party, min: "", max: "" }],
              })
            }
          />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span aria-hidden className={labelClass}>
            {t.fields.advance}
          </span>
          <div className="flex flex-wrap items-start gap-2">
            <SegmentedControl
              aria-label={t.fields.advance}
              options={(["none", "max"] as const).map((v) => ({
                value: v,
                label: t.advance[v],
              }))}
              value={input.advance}
              onChange={(v) => v && set({ advance: v })}
            />
            {input.advance === "max" && (
              <span className="w-36">
                <Field
                  id="objective-advance"
                  name="advanceMax"
                  label={t.fields.advanceMax}
                  hideLabel
                  inputMode="decimal"
                  autoComplete="off"
                  suffix="€"
                  value={input.advanceMax}
                  aria-invalid={errors.advance ? true : undefined}
                  onChange={(e) => set({ advanceMax: e.target.value })}
                />
              </span>
            )}
          </div>
          <FieldError id="objective-advance-error">
            {errors.advance && t.errors.advance}
          </FieldError>
        </div>
        <div className="flex flex-col gap-1.5">
          <span aria-hidden className={labelClass}>
            {t.fields.credits}
          </span>
          <Field
            id="objective-credits"
            name="credits"
            label={t.fields.credits}
            hideLabel
            maxLength={500}
            value={input.credits}
            onChange={(e) => set({ credits: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span aria-hidden className={labelClass}>
            {t.fields.why}
          </span>
          <TextareaField
            id="objective-why"
            name="why"
            label={t.fields.why}
            hideLabel
            rows={2}
            maxLength={2000}
            value={input.why}
            onChange={(e) => set({ why: e.target.value })}
          />
        </div>
      </div>
      {missing > 0 && (
        <FormMessage kind="error">{t.errors.missingCount(missing)}</FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            {t.buttons.cancel}
          </Button>
        )}
        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending || undefined}
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
