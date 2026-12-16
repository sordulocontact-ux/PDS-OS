import { IconPlus } from "nucleo-sharp-essential";

import { termLabel } from "@/lib/deals/term-format";
import type { DealTerm } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { dealTerms, deals };

const slot =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-[color:var(--border-default)] px-3.5 text-body-sm";

/**
 * The terms still to define, as short slots (« + Libellé »): the group
 * « À définir » stays a line, not a wall of empty cards (proto
 * docs/protos/negociation-deal.html, v1). Each opens its term's form for
 * whoever writes the deal; the others read the names.
 */
export function TermSlots({
  terms,
  onOpen,
}: {
  terms: DealTerm[];
  // Absent: read only.
  onOpen?: (term: DealTerm) => void;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {terms.map((term) => {
        const label = termLabel(term);
        return (
          <li key={term.key}>
            {onOpen ? (
              <button
                type="button"
                onClick={() => onOpen(term)}
                aria-label={fr.deals.terms.editTitle(label)}
                className={`${slot} cursor-pointer font-semibold text-[color:var(--text-secondary)] transition-colors hover:border-[color:var(--border-hover)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]`}
              >
                <IconPlus aria-hidden className="size-3.5" />
                {label}
              </button>
            ) : (
              <span
                className={`${slot} text-[color:var(--text-secondary)]`}
                title={fr.deals.terms.states.to_define}
              >
                {label}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
