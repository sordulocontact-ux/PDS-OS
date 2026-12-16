"use client";

import {
  ListLookField,
  type ListLookValue,
} from "@/components/network/lists/list-look-field";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FormHeadTitle } from "@/components/ui/form-head";
import { FormRows } from "@/components/ui/form-row";
import { networkLists } from "@/lib/i18n/fr/network-lists";

const fr = { networkLists };

export const NEW_LIST_NAME_ID = "network-list-name";

/** What a new list is asked: its name, and whether the team shares it.
 * Submitted as `name` and `shared`; read back with `readNewList`. */
export function NewListFields({
  missing,
  onNameFilled,
  autoFocus = false,
  defaultName,
  look,
  onLook,
}: {
  // The name was left empty on submit (docs/DESIGN.md « Manques à la
  // validation »).
  missing: boolean;
  onNameFilled: () => void;
  autoFocus?: boolean;
  // A name proposed (the category a list is made from).
  defaultName?: string;
  // Its icon or picture (Ibé, 09/12/2026).
  look: ListLookValue;
  onLook: (look: ListLookValue) => void;
}) {
  const t = fr.networkLists.new;
  return (
    <>
      <FormHeadTitle
        id={NEW_LIST_NAME_ID}
        name="name"
        label={t.name}
        aria-required
        placeholder={t.namePlaceholder}
        maxLength={120}
        autoFocus={autoFocus}
        defaultValue={defaultName}
        // Back to normal as soon as it is filled (docs/DESIGN.md).
        onChange={(event) => event.currentTarget.value.trim() && onNameFilled()}
        error={missing ? t.nameRequired : undefined}
      />
      <FormRows>
        <ListLookField value={look} onChange={onLook} currentImageUrl={null} />
        <CheckboxField name="shared" label={t.share} />
      </FormRows>
    </>
  );
}

/** The new list's name (trimmed, empty when missing) and sharing. */
export function readNewList(form: HTMLFormElement) {
  const data = new FormData(form);
  return {
    name: String(data.get("name") ?? "").trim(),
    shared: data.get("shared") === "on",
  };
}
