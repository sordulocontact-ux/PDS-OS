import { TermLine } from "@/components/deals/term-line";
import { pointsText, publisherName } from "@/lib/deals/term-format";
import { rightsRest, type RightsValue } from "@/lib/deals/term-rights";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const t = dealTerms;

/**
 * « Droits d'auteur et édition de l'artiste » read on its card (spec PDS of
 * 15/12/2026, § 4): the artist's role and share, its publisher and the
 * editorial share, then « Non attribué » for the rest — never anyone's.
 * Its status is the card's state (DealTerms).
 */
export function TermRightsView({ value }: { value: RightsValue }) {
  const rest = rightsRest(value);
  return (
    <ul className="flex flex-col gap-1.5">
      <TermLine
        name={t.rights.roles[value.role]}
        caption={t.parties.artistRole}
        share={pointsText(value.creatorUnits)}
      />
      <TermLine
        name={publisherName(value.publisher)}
        caption={t.rights.contact}
        share={pointsText(value.publisherUnits)}
      />
      {rest > 0 && (
        <TermLine name={t.rights.unassigned} share={pointsText(rest)} />
      )}
    </ul>
  );
}
