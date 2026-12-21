import { FactCard, FactCards } from "@/components/ui/fact-card";
import { termLabel } from "@/lib/deals/term-format";
import type { DealTerm } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { dealTerms, deals };

/**
 * The terms still to define, as cards the size of the agreed ones (Sacha
 * 17/12/2026: the short slots were hidden), dashed as before: empty
 * places to fill (Ibé, 22/11). The label, « À définir » in grey, the whole card opening its term's form for whoever writes the
 * deal; the others read the names.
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
    <FactCards>
      {terms.map((term) => {
        const label = termLabel(term);
        return (
          <FactCard
            large
            key={term.key}
            label={label}
            value={
              <span className="text-[color:var(--text-tertiary)]">
                {fr.deals.terms.states.to_define}
              </span>
            }
            onClick={onOpen ? () => onOpen(term) : undefined}
            actionLabel={fr.deals.terms.editTitle(label)}
            className="border-[1.5px] border-dashed border-[color:var(--border-default)] bg-transparent"
          />
        );
      })}
    </FactCards>
  );
}
