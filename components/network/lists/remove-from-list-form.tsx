"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  ListPeoplePicker,
  type ListPerson,
} from "@/components/network/lists/list-people-picker";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { removeContactsFromNetworkList } from "@/lib/network/list-people-actions";

const fr = { networkLists };

/**
 * People taken out of a list, shown as pills the person keeps or removes
 * before saying yes: what PO prepares (« retire Yanis et Inès de la liste
 * Managers »). They stay in the Réseau. On the list's page the ticked
 * people are confirmed in one dialog (ListSelectionBar).
 */
export function RemoveFromListForm({
  listId,
  people: initial,
  onSaved,
  onCancel,
  onDone,
}: {
  listId: string;
  people: ListPerson[];
  onSaved?: () => void;
  onCancel: () => void;
  onDone: () => void;
}) {
  const t = fr.networkLists;
  const [people, setPeople] = useState(initial);
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(
    onDone,
    t.removePeople.done(people.length),
  );
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (people.length === 0) return setMissing(true);
        run(async () => {
          const result = await removeContactsFromNetworkList({
            listId,
            contactIds: people.map((p) => p.id),
          });
          if (result.ok) onSaved?.();
          return result;
        });
      }}
    >
      <ListPeoplePicker
        people={people}
        onChange={(next) => {
          setPeople(next);
          setMissing(false);
        }}
        searchable={false}
        required
        error={missing ? t.pick.required : undefined}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.removePeople.submit}
        onCancel={onCancel}
      />
    </form>
  );
}
