"use client";

import { useEffect, useState } from "react";

import {
  SearchPicker,
  type PickerOption,
} from "@/components/catalog/search-picker";
import { CreateContactDialog } from "@/components/network/create-contact-dialog";
import { FieldFrame } from "@/components/ui/form-layout";
import { NameChip, NameChips } from "@/components/ui/name-chip";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { listNetworkPeople } from "@/lib/network/people-actions";

const fr = { networkLists };

/** A person of the Réseau held by a form of the lists. */
export type ListPerson = { id: string; name: string };

/**
 * The people of a form of the lists (« Nouvelle liste », a move, what PO
 * prepares): the Réseau searched as typed, each person picked a pill under
 * the field, removable; « Créer « X » dans le Réseau » adds a contact
 * without leaving, then picks it. `searchable` false: the pills alone (the
 * people of a list one takes out or moves: none is added). The Réseau is
 * read once the form is shown.
 */
export function ListPeoplePicker({
  people,
  onChange,
  searchable = true,
  required = false,
  error,
}: {
  people: ListPerson[];
  onChange: (people: ListPerson[]) => void;
  searchable?: boolean;
  required?: boolean;
  // Nobody chosen on submit (docs/DESIGN.md « Manques à la validation »).
  error?: string;
}) {
  const t = fr.networkLists.pick;
  const [options, setOptions] = useState<PickerOption[]>([]);
  const [creating, setCreating] = useState<string | null>(null);
  useEffect(() => {
    if (!searchable) return;
    let live = true;
    void listNetworkPeople().then((list) => {
      if (live)
        setOptions(
          list.map((p) => ({ id: p.id, label: p.label, detail: p.detail })),
        );
    });
    return () => {
      live = false;
    };
  }, [searchable]);

  const chips = people.length > 0 && (
    <NameChips>
      {people.map((person) => (
        <NameChip
          key={person.id}
          name={person.name}
          person
          onRemove={() => onChange(people.filter((p) => p.id !== person.id))}
          removeLabel={t.remove(person.name)}
        />
      ))}
    </NameChips>
  );
  const errorId = "list-people-error";

  return (
    <FieldFrame
      label={t.label}
      required={required}
      error={error}
      errorId={errorId}
    >
      {searchable ? (
        <SearchPicker
          label={t.label}
          placeholder={t.placeholder}
          options={options}
          excludedIds={new Set(people.map((p) => p.id))}
          onPick={(id) => {
            const picked = options.find((o) => o.id === id);
            if (picked) onChange([...people, { id, name: picked.label }]);
          }}
          onCreate={(query) => setCreating(query)}
          createLabel={(query) => (query ? t.createNamed(query) : t.create)}
          noResultLabel={t.noResult}
          allSelectedLabel={t.allIn}
          openOnFocus={false}
          invalid={Boolean(error)}
          describedBy={error ? errorId : undefined}
          chosen={chips || null}
        />
      ) : (
        chips
      )}
      {searchable && (
        <CreateContactDialog
          open={creating !== null}
          onOpenChange={(open) => !open && setCreating(null)}
          name={creating ?? ""}
          roles={[]}
          onCreated={(id) => {
            const name = creating ?? "";
            setCreating(null);
            onChange([...people, { id, name }]);
          }}
        />
      )}
    </FieldFrame>
  );
}
