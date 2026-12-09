"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { OptionSelect } from "@/components/projects/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FieldFrame } from "@/components/ui/form-layout";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  transmitParticipations,
  type TransmitParticipationsResult,
} from "@/lib/deals/transmit-actions";
import type { DealNegotiator } from "@/lib/deals/types";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";

const fr = { pdsMic };

type Errors = NonNullable<TransmitParticipationsResult["fieldErrors"]>;

// The fields in the order they are shown: the first in error takes the
// focus.
const FIELD_IDS = {
  assigneeId: "transmit-negotiator",
  dueOn: "transmit-due",
} as const;

/**
 * « Transmettre au business manager » (PDS MIC, Ibé 02/12/2026): who
 * negotiates (a member holding « negotiate », the only one preselected), the
 * date he answers by (the project's accords deadline when it is still to
 * come), a note, and the artists ticked as a reminder. Every missing field
 * in red at the first try; the database opens or takes each one's deal.
 */
export function TransmitForm({
  projectId,
  participations,
  negotiators,
  dueOn,
  today,
  onDone,
  onCancel,
}: {
  projectId: string;
  // The artists ticked: participation id and « Artiste · Titre ».
  participations: { id: string; name: string }[];
  negotiators: DealNegotiator[];
  // The project's accords deadline (S-3), when it has a shoot.
  dueOn: string | null;
  // Paris's day: a past deadline is not proposed.
  today: string;
  // Once sent (the selection empties), or let go.
  onDone: () => void;
  onCancel: () => void;
}) {
  const t = fr.pdsMic.transmit;
  const [errors, setErrors] = useState<Errors>({});
  const { pending, error, run } = useWriteSubmit(onDone, "");
  // The fields still in red, counted above the button (« Manques à la
  // validation »); none: the write's own error.
  const missing = Object.values(errors).filter(Boolean).length;
  const clear = (key: keyof Errors) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  const submit = (data: FormData) => {
    const assigneeId = String(data.get("assigneeId") ?? "");
    const due = String(data.get("dueOn") ?? "");
    const next: Errors = {};
    if (!assigneeId) next.assigneeId = t.errors.negotiatorRequired;
    if (!due) next.dueOn = t.errors.dueRequired;
    else if (due < today) next.dueOn = t.errors.duePast;
    setErrors(next);
    const first = next.assigneeId ? "assigneeId" : next.dueOn ? "dueOn" : null;
    if (first) return void document.getElementById(FIELD_IDS[first])?.focus();
    run(async () => {
      const result = await transmitParticipations({
        projectId,
        participationIds: participations.map((p) => p.id),
        assigneeId,
        dueOn: due,
        note: String(data.get("note") ?? ""),
      });
      if (!result.ok) setErrors(result.fieldErrors ?? {});
      return result;
    });
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
    >
      <OptionSelect
        id={FIELD_IDS.assigneeId}
        name="assigneeId"
        label={t.negotiator}
        required
        placeholder={t.negotiatorPlaceholder}
        items={Object.fromEntries(negotiators.map((n) => [n.id, n.name]))}
        defaultValue={negotiators.length === 1 ? negotiators[0].id : null}
        onValueChange={() => clear("assigneeId")}
        error={errors.assigneeId}
      />
      <Field
        id={FIELD_IDS.dueOn}
        name="dueOn"
        type="date"
        label={t.dueOn}
        required
        min={today}
        defaultValue={dueOn && dueOn >= today ? dueOn : undefined}
        onChange={() => clear("dueOn")}
        error={errors.dueOn}
      />
      <TextareaField name="note" label={t.note} rows={3} />
      <FieldFrame label={t.artists} error={errors.participationIds}>
        <ul className="flex flex-col gap-1 text-[length:var(--type-body-md)] text-[color:var(--text-primary)]">
          {participations.map((p) => (
            <li key={p.id} className="truncate">
              {p.name}
            </li>
          ))}
        </ul>
      </FieldFrame>
      {missing > 0 ? (
        <FormMessage kind="error">
          {fr.pdsMic.missingCount(missing)}
        </FormMessage>
      ) : (
        error && <FormMessage kind="error">{error}</FormMessage>
      )}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        onCancel={onCancel}
      />
    </form>
  );
}
