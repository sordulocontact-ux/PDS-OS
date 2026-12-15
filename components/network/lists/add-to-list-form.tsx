"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  lookValueOf,
  saveNewListLook,
} from "@/components/network/lists/list-look-field";
import {
  ListPeoplePicker,
  type ListPerson,
} from "@/components/network/lists/list-people-picker";
import {
  NEW_LIST_NAME_ID,
  NewListFields,
  readNewList,
} from "@/components/network/lists/new-list-fields";
import { OptionSelect } from "@/components/projects/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { moveContactsToNetworkList } from "@/lib/network/list-people-actions";
import {
  addContactsToNetworkList,
  createNetworkList,
} from "@/lib/network/lists-actions";
import {
  networkListRoutes,
  type NetworkListOption,
} from "@/lib/network/lists-types";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { networkLists };

// The choice of the select that makes a new list.
const NEW = "new";
const LIST_ID = "add-to-list";

type Missing = "list" | "name" | "people" | null;

/**
 * People sent to a list, one of the viewer's or a new one (its name, shared
 * or not): the ticked people of the Réseau or a whole category
 * (`contactIds`), or people shown as pills the person keeps or removes
 * (`people`: the ticked people of a list, what PO prepares). `from`: the
 * list they leave, so they are moved, with their follow-up, and the page
 * stays; without it they are added, and a new list opens. `stay`: nothing
 * opens, `onSaved` gets the list (PO's draft).
 */
export function AddToListForm({
  lists,
  contactIds = [],
  people: initialPeople,
  from,
  defaultListId,
  defaultName,
  stay = false,
  onSaved,
  onCancel,
  onDone,
}: {
  lists: NetworkListOption[];
  contactIds?: string[];
  people?: ListPerson[];
  from?: { id: string };
  defaultListId?: string;
  // The name proposed for a new list (a category's).
  defaultName?: string;
  stay?: boolean;
  onSaved?: (list: { id: string; name: string }) => void;
  onCancel: () => void;
  onDone: () => void;
}) {
  const t = fr.networkLists;
  const router = useRouter();
  const targets = from ? lists.filter((l) => l.id !== from.id) : lists;
  // No list yet: a new one, without asking.
  const [listId, setListId] = useState(
    defaultListId ?? (targets.length === 0 ? NEW : ""),
  );
  const [people, setPeople] = useState(initialPeople ?? null);
  const [missing, setMissing] = useState<Missing>(null);
  const [look, setLook] = useState(() => lookValueOf(null));
  const { pending, error, run } = useWriteSubmit(onDone, t.new.done);
  const isNew = listId === NEW;

  // A new list: made with its people, or empty before they move into it.
  async function toNewList(
    form: { name: string; shared: boolean },
    ids: string[],
  ): Promise<WriteResult> {
    const created = await createNetworkList({
      ...form,
      contactIds: from ? [] : ids,
    });
    if (!created.ok) return created;
    await saveNewListLook(created.id, look);
    const saved = { id: created.id, name: form.name };
    if (!from) {
      if (stay) onSaved?.(saved);
      else router.push(networkListRoutes.list(created.id));
      return created;
    }
    const moved = await moveContactsToNetworkList({
      fromListId: from.id,
      toListId: created.id,
      toListName: form.name,
      contactIds: ids,
    });
    if (moved.ok) onSaved?.(saved);
    return moved;
  }

  async function toList(list: NetworkListOption, ids: string[]) {
    const result = from
      ? await moveContactsToNetworkList({
          fromListId: from.id,
          toListId: list.id,
          toListName: list.name,
          contactIds: ids,
        })
      : await addContactsToNetworkList({
          listId: list.id,
          listName: list.name,
          contactIds: ids,
        });
    if (result.ok) onSaved?.({ id: list.id, name: list.name });
    return result;
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const ids = people ? people.map((p) => p.id) : contactIds;
        if (ids.length === 0) return setMissing("people");
        if (!listId) {
          setMissing("list");
          return void document.getElementById(LIST_ID)?.focus();
        }
        if (isNew) {
          const form = readNewList(event.currentTarget);
          setMissing(form.name ? null : "name");
          if (!form.name)
            return void document.getElementById(NEW_LIST_NAME_ID)?.focus();
          return run(() => toNewList(form, ids));
        }
        const list = targets.find((l) => l.id === listId);
        if (list) run(() => toList(list, ids));
      }}
    >
      {people && (
        <ListPeoplePicker
          people={people}
          onChange={(next) => {
            setPeople(next);
            if (missing === "people") setMissing(null);
          }}
          // The people of a list one moves: none is added from here.
          searchable={!from}
          required
          error={missing === "people" ? t.pick.required : undefined}
        />
      )}
      {targets.length > 0 && (
        <OptionSelect
          id={LIST_ID}
          name="list"
          label={from ? t.move.list : t.addTo.list}
          required
          placeholder={t.addTo.placeholder}
          defaultValue={defaultListId}
          items={{
            [NEW]: t.addTo.newList,
            ...Object.fromEntries(
              targets.map((l) => [l.id, `${l.name} · ${t.states[l.state]}`]),
            ),
          }}
          onValueChange={(value) => {
            setListId(value);
            setMissing(null);
          }}
          error={missing === "list" ? t.addTo.listRequired : undefined}
        />
      )}
      {isNew && (
        <NewListFields
          missing={missing === "name"}
          onNameFilled={() => setMissing(null)}
          autoFocus={targets.length === 0}
          defaultName={defaultName}
          look={look}
          onLook={setLook}
        />
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={
          from ? t.move.submit : isNew ? t.new.submit : t.addTo.submit
        }
        onCancel={onCancel}
      />
    </form>
  );
}
