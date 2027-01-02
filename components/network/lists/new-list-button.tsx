"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  ListPeoplePicker,
  type ListPerson,
} from "@/components/network/lists/list-people-picker";
import {
  lookValueOf,
  saveNewListLook,
} from "@/components/network/lists/list-look-field";
import {
  NEW_LIST_NAME_ID,
  NewListFields,
  readNewList,
} from "@/components/network/lists/new-list-fields";
import { Button } from "@/components/ui/button";
import { newFolderTileClass } from "@/components/ui/folder-tile";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { createNetworkList } from "@/lib/network/lists-actions";
import { networkListRoutes } from "@/lib/network/lists-types";

const fr = { networkLists, dialogs };

/** « Nouvelle liste »: its name, its sharing and its first people, picked in
 * the Réseau from the form (Sacha, 09/12/2026); the new list's page opens. `tile`: the dashed folder tile of the
 * Réseau's entry instead of a button. */
export function NewListButton({ tile = false }: { tile?: boolean }) {
  const t = fr.networkLists.new;
  const [open, setOpen] = useState(false);
  return (
    <>
      {tile ? (
        // The dashed tile that ends the Réseau's folders.
        <button
          type="button"
          className={newFolderTileClass}
          onClick={() => setOpen(true)}
        >
          <IconPlus aria-hidden className="size-4" />
          {t.button}
        </button>
      ) : (
        <Button size="lg" onClick={() => setOpen(true)}>
          <IconPlus aria-hidden data-icon="inline-start" />
          {t.button}
        </Button>
      )}
      <FormDialog
        size="compact"
        open={open}
        onOpenChange={setOpen}
        title={t.title}
        closeLabel={fr.dialogs.close}
      >
        {open && <NewListForm onDone={() => setOpen(false)} />}
      </FormDialog>
    </>
  );
}

/** What PO proposes for a new list: its name and the people found in the
 * Réseau, kept or removed in the form (docs/ASSISTANT.md). */
export type NewListInitial = { name: string; contacts: ListPerson[] };

/**
 * The form of « Nouvelle liste ». `initial` pre-fills it (PO's draft);
 * `stay`: once saved, stay on the page and tell `onSaved` instead of
 * opening the new list.
 */
export function NewListForm({
  onDone,
  initial,
  stay = false,
  onSaved,
  onCancel,
}: {
  onDone: () => void;
  initial?: NewListInitial;
  stay?: boolean;
  onSaved?: (id: string) => void;
  onCancel?: () => void;
}) {
  const t = fr.networkLists.new;
  const router = useRouter();
  const [missing, setMissing] = useState(false);
  const [contacts, setContacts] = useState<ListPerson[]>(
    initial?.contacts ?? [],
  );
  const [look, setLook] = useState(() => lookValueOf(null));
  const { pending, error, run } = useWriteSubmit(onDone, t.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const { name, shared } = readNewList(event.currentTarget);
        setMissing(!name);
        if (!name)
          return void document.getElementById(NEW_LIST_NAME_ID)?.focus();
        run(async () => {
          const result = await createNetworkList({
            name,
            shared,
            contactIds: contacts.map((c) => c.id),
          });
          if (result.ok) {
            await saveNewListLook(result.id, look);
            if (stay) onSaved?.(result.id);
            else router.push(networkListRoutes.list(result.id));
          }
          return result;
        });
      }}
    >
      <NewListFields
        missing={missing}
        onNameFilled={() => setMissing(false)}
        autoFocus={!initial}
        defaultName={initial?.name}
        look={look}
        onLook={setLook}
      />
      <ListPeoplePicker people={contacts} onChange={setContacts} />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        onCancel={onCancel ?? onDone}
      />
    </form>
  );
}
