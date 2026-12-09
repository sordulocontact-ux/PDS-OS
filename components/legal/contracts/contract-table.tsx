import type { ReactNode } from "react";

import { StatusBadge } from "@/components/ui/status-badge";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { masterPage } from "@/lib/i18n/fr/master-page";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import type { Tone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

const fr = { legalContracts, legalForms, masterPage };

/** The person's roles, as their credits say them. */
// Their credits, else their roles in the legal file (a studio added
// without a credit was said « Artiste interprète », seen 06/12/2026).
export const rolesOf = (
  row: Pick<AgreementRow, "creditRoles"> &
    Partial<Pick<AgreementRow, "formRoles">>,
) =>
  row.creditRoles.map((r) => fr.masterPage.credits.roles[r]).join(", ") ||
  (row.formRoles ?? []).map((r) => fr.legalForms.roles[r]).join(", ") ||
  fr.legalForms.roles.performer;

// One grid for the whole list on a wide screen (Personne · Fiche · Décision
// · Ce qui bloque), each line taking its columns (subgrid): the header and
// every line share the same widths. On a phone each line is its own grid:
// the person and the fiche on the first line, the rest under.
const table =
  "flex flex-col md:grid md:grid-cols-[minmax(0,1.2fr)_auto_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-6";
const line =
  "grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 md:col-span-full md:grid-cols-subgrid md:items-center";

/**
 * « Contrats des intervenants » (PDS MIC 3, 08): one line per person, to
 * read — their fiche and their decision as two separate states, what blocks
 * next in a word. A line opens the person's decision in a side sheet;
 * nothing is edited in the list.
 */
export function ContractTable({ children }: { children: ReactNode }) {
  const c = fr.legalContracts.agreements.decisions.columns;
  return (
    <div
      className={cn(
        table,
        "overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card",
      )}
    >
      <div
        aria-hidden
        className={cn(
          line,
          "hidden border-b border-[color:var(--border-hairline)] bg-[var(--surface-soft)] px-4 py-2 text-caption text-[color:var(--text-tertiary)] md:grid",
        )}
      >
        <span>{c.person}</span>
        <span>{c.fiche}</span>
        <span>{c.decision}</span>
        <span>{c.next}</span>
      </div>
      {children}
    </div>
  );
}

/** One person of the list; the whole line opens their decision. */
export function ContractTableRow({
  name,
  roles,
  fiche,
  decision,
  next,
  onClick,
  label,
}: {
  name: string;
  roles: string;
  fiche: { tone: Tone; label: string };
  decision: ReactNode;
  // What blocks next, in a word, or a contract's state; nothing if nothing.
  next: ReactNode;
  onClick: () => void;
  // What the line's click does, for a screen reader.
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        line,
        "w-full cursor-pointer border-b border-[color:var(--border-hairline)] px-4 py-3 text-left text-body-sm outline-none [transition:var(--transition-control)] last:border-b-0 hover:bg-[var(--control-bg-hover)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]",
      )}
    >
      <span className="sr-only">{label}</span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-caption text-[color:var(--text-secondary)]">
          {roles}
        </span>
      </span>
      <span className="col-start-2 row-start-1 justify-self-end md:col-start-auto md:row-start-auto md:justify-self-start">
        <StatusBadge tone={fiche.tone} size="sm">
          {fiche.label}
        </StatusBadge>
      </span>
      <span className="min-w-0 break-words">{decision}</span>
      <span className="min-w-0 break-words text-[color:var(--text-secondary)] max-md:col-start-2 max-md:row-start-2 max-md:justify-self-end">
        {next}
      </span>
    </button>
  );
}
