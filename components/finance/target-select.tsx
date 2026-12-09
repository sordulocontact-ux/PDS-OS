"use client";

import { SearchSelectRow } from "@/components/finance/search-select-row";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { treasury } from "@/lib/i18n/fr/treasury";

const fr = { treasury };

/**
 * A project, an artist, a deal or a member named by a Finance form, from
 * finance_targets (names only): the live ones, alphabetically, plus the
 * one already chosen even when archived; « Aucun » first.
 */
export function TargetSelect({
  id,
  label,
  kind,
  targets,
  value,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  kind: FinanceTarget["kind"];
  targets: FinanceTarget[];
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const t = fr.treasury.incomeForm;
  const options = {
    "": t.none,
    ...Object.fromEntries(
      targets
        .filter((x) => x.kind === kind && (!x.archived || x.id === value))
        .sort((a, b) => a.name.localeCompare(b.name, "fr"))
        .map((x) => [x.id, x.name]),
    ),
  };
  return (
    <SearchSelectRow
      id={id}
      label={label}
      hint={hint}
      options={options}
      value={value}
      onChange={onChange}
    />
  );
}
