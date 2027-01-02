"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { FieldError, FormMessage } from "@/components/auth/form-message";
import type { PickerOption } from "@/components/catalog/search-picker";
import { CreateContactDialog } from "@/components/network/create-contact-dialog";
import { Button } from "@/components/ui/button";
import { CheckList } from "@/components/ui/check-list";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { addContactsToNetworkList } from "@/lib/network/lists-actions";

const fr = { networkLists };

/**
 * « Ajouter des personnes » to a list: the Réseau searched as typed, several
 * people ticked, added together on the button, in the centred modal (Sacha,
 * 31/12/2026: a click added at once, in a panel too big for it); « Créer
 * « X » dans le Réseau » adds a contact without leaving, then ticks it. The
 * main gesture of a list's page, and its empty state's action.
 */
export function AddPeopleButton({
  listId,
  listName,
  options,
  inList,
  variant = "default",
}: {
  listId: string;
  listName: string;
  // The live contacts of the Réseau, with what they do.
  options: PickerOption[];
  inList: string[];
  variant?: "default" | "outline";
}) {
  const t = fr.networkLists.addPeople;
  return (
    <DialogButton
      label={t.button}
      icon={IconPlus}
      variant={variant}
      size="lg"
      compact
      title={t.title}
    >
      {(close) => (
        <AddPeopleForm
          listId={listId}
          listName={listName}
          options={options}
          inList={inList}
          onDone={close}
        />
      )}
    </DialogButton>
  );
}

const ERROR_ID = "add-people-error";

function AddPeopleForm({
  listId,
  listName,
  options,
  inList,
  onDone,
}: {
  listId: string;
  listName: string;
  options: PickerOption[];
  inList: string[];
  onDone: () => void;
}) {
  const t = fr.networkLists.addPeople;
  const { pending, error, run } = useWriteSubmit(onDone, "");
  const [ids, setIds] = useState<string[]>([]);
  const [missing, setMissing] = useState(false);
  // Made from here: ticked before the page knows them.
  const [created, setCreated] = useState<PickerOption[]>([]);
  const [creating, setCreating] = useState<string | null>(null);
  const held = new Set(inList);
  const known = new Set(options.map((o) => o.id));
  const offered = [
    ...created.filter((o) => !known.has(o.id)),
    ...options.filter((o) => !held.has(o.id)),
  ];

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setMissing(ids.length === 0);
        if (ids.length > 0)
          run(() =>
            addContactsToNetworkList({ listId, listName, contactIds: ids }),
          );
      }}
    >
      <div className="flex flex-col gap-1.5">
        <CheckList
          label={t.label}
          noResult={t.none}
          options={offered}
          value={ids}
          onChange={(next) => {
            setIds(next);
            setMissing(false);
          }}
          invalid={missing}
          describedBy={missing ? ERROR_ID : undefined}
          create={(query) => (
            <Button
              type="button"
              variant="ghost"
              className="justify-start px-2"
              onClick={() => setCreating(query)}
            >
              <IconPlus aria-hidden data-icon="inline-start" />
              {query ? t.createNamed(query) : t.create}
            </Button>
          )}
        />
        {missing && <FieldError id={ERROR_ID}>{t.required}</FieldError>}
      </div>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit(ids.length)}
        onCancel={onDone}
      />
      <CreateContactDialog
        open={creating !== null}
        onOpenChange={(open) => !open && setCreating(null)}
        name={creating ?? ""}
        roles={[]}
        onCreated={(id) => {
          setCreated((list) => [{ id, label: creating ?? "" }, ...list]);
          setIds((list) => [...list, id]);
          setCreating(null);
        }}
      />
    </form>
  );
}
