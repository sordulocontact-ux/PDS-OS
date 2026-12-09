"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState, type FormEvent } from "react";

import {
  PersonPickerField,
  type PersonOption,
} from "@/components/network/person-picker-field";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { partyKey, type TermParty } from "@/lib/deals/term-shares";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { listNetworkPeople } from "@/lib/network/people-actions";

const t = dealTerms;

// The two parties every deal has, before the Réseau (never a contact's id).
const PDS = "pds";
const ARTIST = "artist";

export type PickedParty = { party: TermParty; caption: string | null };

function AddPartyForm({
  artist,
  taken,
  onPick,
  onDone,
}: {
  artist: string;
  taken: string[];
  onPick: (picked: PickedParty) => void;
  onDone: () => void;
}) {
  const [picked, setPicked] = useState<PickedParty | null>(null);
  const [error, setError] = useState<string | null>(null);
  // PDS Records and the deal's artist first, while not in the split yet,
  // then the Réseau.
  const load = async (): Promise<PersonOption[]> => [
    ...(taken.includes(PDS)
      ? []
      : [{ id: PDS, label: t.parties.pds, detail: t.parties.pdsRole }]),
    ...(taken.includes(ARTIST)
      ? []
      : [{ id: ARTIST, label: artist, detail: t.parties.artistRole }]),
    ...(await listNetworkPeople()),
  ];
  function submit(event: FormEvent<HTMLFormElement>) {
    // A contact created from the picker submits its own form (a modal).
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    // Rendered in a portal, the submit still bubbles through React to the
    // term's own form around the button: it stops here.
    event.stopPropagation();
    if (!picked) return setError(t.split.partyRequired);
    if (taken.includes(partyKey(picked.party)))
      return setError(t.split.partyAlready);
    onPick(picked);
    onDone();
  }
  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
      <PersonPickerField
        refName="partyId"
        nameName="partyName"
        legend={t.split.party}
        load={load}
        defaultRef={null}
        defaultName={null}
        createRoles={[]}
        refOfContact={(id) => id}
        allowNameOnly={false}
        required
        error={error ?? undefined}
        onPick={(option) => {
          setError(null);
          if (!option) return setPicked(null);
          const party: TermParty =
            option.id === PDS
              ? { kind: "pds" }
              : option.id === ARTIST
                ? { kind: "artist", name: artist }
                : { kind: "contact", contactId: option.id, name: option.label };
          setPicked({ party, caption: option.detail || null });
        }}
      />
      <DialogFormActions
        pending={false}
        submitLabel={t.split.addPartySubmit}
        onCancel={onDone}
      />
    </form>
  );
}

/**
 * « + Ajouter une partie » of a split (proto « Parcours d'un deal » v5,
 * fiche `term`), or « Choisir la partie » of a line that names none: PDS
 * Records, the deal's artist, or a person or a structure of the Réseau
 * (`PersonPickerField`, never a free name; created in the Réseau without
 * leaving the form), once only.
 */
export function SplitPartyButton({
  artist,
  taken,
  onPick,
  label = t.split.addParty,
  title = t.split.addPartyTitle,
}: {
  artist: string;
  // The parties already in the split (partyKey).
  taken: string[];
  onPick: (picked: PickedParty) => void;
  label?: string;
  title?: string;
}) {
  return (
    <DialogButton
      label={label}
      icon={IconPlus}
      variant="outline"
      size="sm"
      title={title}
    >
      {(close) => (
        <AddPartyForm
          artist={artist}
          taken={taken}
          onPick={onPick}
          onDone={close}
        />
      )}
    </DialogButton>
  );
}
