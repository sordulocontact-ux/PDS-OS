"use client";

import { FieldFrame } from "@/components/ui/form-layout";
import { SearchSelect } from "@/components/ui/search-select";
import { treasury } from "@/lib/i18n/fr/treasury";

const fr = { treasury };

/**
 * A choice searched as one types, in its row of a Finance form (the label on
 * the left in a modal, as the sheet says its facts): the one frame of every
 * `SearchSelect` of Finance, so the row is changed once.
 */
export function SearchSelectRow({
  id,
  label,
  options,
  value,
  onChange,
  required = false,
  hint,
  error,
  badge,
  keywords,
  searchPlaceholder,
  emptyLabel,
  placeholder,
}: {
  id: string;
  label: string;
  options: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  hint?: string;
  error?: string | null;
  badge?: (value: string) => React.ReactNode;
  keywords?: (value: string) => string;
  // Said in the search field and when nothing matches (« Rechercher » and
  // « Aucun résultat » by default).
  searchPlaceholder?: string;
  emptyLabel?: string;
  // Said in the closed box while nothing is chosen.
  placeholder?: string;
}) {
  const t = fr.treasury.incomeForm;
  return (
    <FieldFrame
      label={label}
      htmlFor={id}
      required={required}
      hint={hint}
      error={error}
      errorId={`${id}-error`}
    >
      <SearchSelect
        id={id}
        label={label}
        options={options}
        value={value}
        onChange={onChange}
        searchPlaceholder={searchPlaceholder ?? t.search}
        emptyLabel={emptyLabel ?? t.noMatch}
        required={required}
        invalid={Boolean(error)}
        describedBy={error ? `${id}-error` : undefined}
        placeholder={placeholder}
        badge={badge}
        keywords={keywords}
        fill
      />
    </FieldFrame>
  );
}
