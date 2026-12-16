import { StatusBadge } from "@/components/ui/status-badge";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";

const fr = { legalSplits };

/** « Issu du deal » (spec PDS of 15/12/2026, § 5): a line of the split
 * taken from the artist's deal, said on its card and its part. */
export function FromDealBadge() {
  return (
    <StatusBadge tone="info" size="sm" className="self-start">
      {fr.legalSplits.fromDeal}
    </StatusBadge>
  );
}
