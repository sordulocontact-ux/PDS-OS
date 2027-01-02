import { Field } from "@/components/auth/field";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";

export const LIST_NAME_ID = "record-list-name";

/** The name of a list, new or renamed; read back with `readListName`. */
export function ListNameField({
  missing,
  onFilled,
  defaultValue,
}: {
  missing: boolean;
  onFilled: () => void;
  defaultValue?: string;
}) {
  return (
    <Field
      id={LIST_NAME_ID}
      name="name"
      label={t.form.name}
      required
      defaultValue={defaultValue}
      maxLength={120}
      autoFocus
      autoComplete="off"
      // Back to normal as soon as it is filled (docs/DESIGN.md).
      onChange={(event) => event.currentTarget.value.trim() && onFilled()}
      error={missing ? t.form.nameRequired : undefined}
    />
  );
}

/** The name typed, trimmed; empty, the field takes the focus. */
export function readListName(form: HTMLFormElement): string {
  const name = String(new FormData(form).get("name") ?? "").trim();
  if (!name) document.getElementById(LIST_NAME_ID)?.focus();
  return name;
}
