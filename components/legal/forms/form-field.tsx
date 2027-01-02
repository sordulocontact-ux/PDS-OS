"use client";

import { Field } from "@/components/auth/field";
import { TextareaField } from "@/components/auth/textarea-field";
import { OptionSelect } from "@/components/projects/option-select";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import type { FormField } from "@/lib/legal/forms/definition";

const fr = { legalForms };

// The choices asked as cards (few, short, one tap) rather than a menu.
const CARD_CHOICES = new Set(["entity_type", "category"]);

/** The label of a field: a company's contact is its legal representative. */
export function fieldLabel(id: string, company: boolean): string {
  const t = fr.legalForms;
  return (company ? t.companyFields[id] : undefined) ?? t.fields[id] ?? id;
}

/** One question of the public fiche, in the input that fits it. */
export function FormFieldInput({
  field,
  label,
  value,
  required,
  hint,
  error,
  onChange,
}: {
  field: FormField;
  label: string;
  value: string;
  required: boolean;
  hint?: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const t = fr.legalForms;
  if (field.type === "checkbox")
    return (
      <CheckboxField
        name={field.id}
        label={t.public.noPublisher}
        checked={value === "yes"}
        onChange={(checked) => onChange(checked ? "yes" : "no")}
      />
    );
  if (field.type === "select" && CARD_CHOICES.has(field.id))
    return (
      <ChoiceCards
        name={field.id}
        legend={label}
        hideLegend={field.id === "entity_type"}
        required={required}
        hint={error ?? hint}
        columns={2}
        value={value || null}
        onChange={onChange}
        choices={(field.options ?? [])
          // « Artiste secondaire » is read, no longer offered (fiche v3).
          .filter((option) => option !== "secondary" || value === option)
          .map((option) => ({
            value: option,
            label:
              field.id === "entity_type"
                ? t.public.entity[option as "person" | "company"]
                : (t.options[field.id]?.[option] ?? option),
          }))}
      />
    );
  if (field.type === "select")
    return (
      <OptionSelect
        name={field.id}
        label={label}
        required={required}
        items={t.options[field.id] ?? {}}
        defaultValue={value || null}
        hint={hint}
        error={error}
        onValueChange={onChange}
      />
    );
  if (field.type === "textarea")
    return (
      <TextareaField
        name={field.id}
        label={label}
        aria-required={required || undefined}
        hint={hint}
        error={error}
        rows={3}
        maxLength={2000}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  return (
    <Field
      name={field.id}
      type={field.type}
      label={label}
      aria-required={required || undefined}
      hint={hint}
      error={error}
      maxLength={300}
      autoComplete="off"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
