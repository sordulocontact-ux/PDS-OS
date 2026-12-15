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
  editParticipationDeals,
  type DealsEditDefaults,
  type EditParticipationDealsResult,
} from "@/lib/deals/edit-deals-actions";
import type { DealNegotiator } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";

const fr = { deals, pdsMic };

type Errors = NonNullable<EditParticipationDealsResult["fieldErrors"]>;

const DUE_ID = "deals-edit-due";

/**
 * « Modifier les deals » of a PDS MIC (12/12/2026; was « Transmettre au
 * business manager »): each artist ticked already has his deal. The form
 * opens on what their deals have in common (`defaults`: the negotiator, the
 * date, passed or not, shown as it is; the note when one artist is ticked:
 * « ne jamais faire retaper »), else the only negotiator. Only what was
 * changed is sent: a date already passed and left as it is never blocks a
 * change of negotiator; a date changed must be to come, said at the first
 * try only.
 */
export function DealsEditForm({
  projectId,
  participations,
  negotiators,
  defaults,
  today,
  onDone,
  onCancel,
}: {
  projectId: string;
  // The artists ticked: participation id and « Artiste · Titre ».
  participations: { id: string; name: string }[];
  negotiators: DealNegotiator[];
  defaults: DealsEditDefaults;
  // Paris's day: a date changed is to come.
  today: string;
  // Once saved (the selection empties), or let go.
  onDone: () => void;
  onCancel: () => void;
}) {
  const t = fr.pdsMic.transmit;
  const initial = {
    assigneeId:
      defaults.assigneeId ??
      (negotiators.length === 1 ? negotiators[0].id : null),
    dueOn: defaults.dueOn,
    note: defaults.note ?? "",
  };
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
    const note = String(data.get("note") ?? "").trim();
    // What changed: a negotiator chosen other than the deals' own (the only
    // one preselected is sent: it may not be theirs yet), a date changed,
    // a note changed.
    const sendAssignee =
      assigneeId && assigneeId !== defaults.assigneeId ? assigneeId : null;
    const sendDue = due && due !== initial.dueOn ? due : null;
    const sendNote = note && note !== initial.note ? note : null;
    const next: Errors = {};
    if (sendDue && sendDue < today) next.dueOn = t.errors.duePast;
    setErrors(next);
    if (next.dueOn) return void document.getElementById(DUE_ID)?.focus();
    run(async () => {
      if (!sendAssignee && !sendDue && !sendNote)
        return { ok: false, error: fr.deals.editDeals.nothing };
      const result = await editParticipationDeals({
        projectId,
        participationIds: participations.map((p) => p.id),
        assigneeId: sendAssignee,
        dueOn: sendDue,
        note: sendNote,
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
        id="deals-edit-negotiator"
        name="assigneeId"
        label={t.negotiator}
        placeholder={t.negotiatorPlaceholder}
        items={Object.fromEntries(negotiators.map((n) => [n.id, n.name]))}
        defaultValue={initial.assigneeId}
        onValueChange={() => clear("assigneeId")}
        error={errors.assigneeId}
      />
      <Field
        id={DUE_ID}
        name="dueOn"
        type="date"
        label={t.dueOn}
        defaultValue={initial.dueOn ?? undefined}
        onChange={() => clear("dueOn")}
        error={errors.dueOn}
      />
      <TextareaField
        name="note"
        label={t.note}
        rows={3}
        defaultValue={initial.note}
      />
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
        submitLabel={fr.deals.editDeals.submit}
        onCancel={onCancel}
      />
    </form>
  );
}
