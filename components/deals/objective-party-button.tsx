"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState, type FormEvent } from "react";

import { PersonPickerField } from "@/components/network/person-picker-field";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import type { PartyInput } from "@/lib/deals/objective";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { listNetworkPeople } from "@/lib/network/people-actions";

const t = dealObjective;

type Picked = Pick<PartyInput, "contactId" | "name" | "role">;

function AddPartyForm({
  taken,
  onAdd,
  onDone,
}: {
  taken: string[];
  onAdd: (party: Picked) => void;
  onDone: () => void;
}) {
  const [picked, setPicked] = useState<Picked | null>(null);
  const [error, setError] = useState<string | null>(null);
  function submit(event: FormEvent<HTMLFormElement>) {
    // A contact created from the picker submits its own form (a modal).
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    if (!picked) return setError(t.partyRequired);
    if (taken.includes(picked.contactId)) return setError(t.partyAlready);
    onAdd(picked);
    onDone();
  }
  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
      <PersonPickerField
        refName="contactId"
        nameName="contactName"
        legend={t.party}
        load={() => listNetworkPeople()}
        defaultRef={null}
        defaultName={null}
        createRoles={[]}
        refOfContact={(id) => id}
        allowNameOnly={false}
        required
        error={error ?? undefined}
        onPick={(option) => {
          setError(null);
          setPicked(
            option
              ? {
                  contactId: option.id,
                  name: option.label,
                  role: option.detail || null,
                }
              : null,
          );
        }}
      />
      <DialogFormActions
        pending={false}
        submitLabel={t.addPartySubmit}
        onCancel={onDone}
      />
    </form>
  );
}

/**
 * « + Ajouter une partie » of a split of the master: a person or a structure
 * of the Réseau (`PersonPickerField`, never a free name; created in the
 * Réseau without leaving the form), once only.
 */
export function ObjectivePartyButton({
  taken,
  onAdd,
}: {
  taken: string[];
  onAdd: (party: Picked) => void;
}) {
  return (
    <DialogButton
      label={t.addParty}
      icon={IconPlus}
      variant="outline"
      size="sm"
      title={t.addPartyTitle}
    >
      {(close) => <AddPartyForm taken={taken} onAdd={onAdd} onDone={close} />}
    </DialogButton>
  );
}
