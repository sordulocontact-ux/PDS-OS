import { StatusBadge } from "@/components/ui/status-badge";
import type { Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { dealStageToneOf } from "@/lib/ui/state-tones";

const fr = { deals, pdsMic };

/** A deal's stage in words, « Accord de principe à valider » while the
 * direction decides it (BIZ 4), in green once validated. A stopped deal
 * says how it ended (PDS MIC 04/12/2026): « Refusé », « Sans réponse »,
 * « Retiré du projet », « Abandonné » for another reason (or none known). */
export function DealStageBadge({
  deal,
  size = "sm",
}: {
  deal: Pick<Deal, "stage" | "agreementStatus"> & {
    outcome?: Deal["outcome"];
  };
  size?: "sm" | "md";
}) {
  return (
    <StatusBadge tone={dealStageToneOf(deal)} size={size}>
      {dealStageLabel(deal)}
    </StatusBadge>
  );
}

/** The words of the badge. */
function dealStageLabel(
  deal: Pick<Deal, "stage" | "agreementStatus"> & {
    outcome?: Deal["outcome"];
  },
): string {
  if (deal.stage === "agreement" && deal.agreementStatus)
    return fr.deals.agreement[deal.agreementStatus];
  if (deal.stage === "abandoned" && deal.outcome && deal.outcome !== "other")
    return fr.pdsMic.outcomes[deal.outcome];
  return fr.deals.stages[deal.stage];
}
