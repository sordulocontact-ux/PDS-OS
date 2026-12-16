// « Modifier les deals » of a PDS MIC (12/12/2026): which participations its
// checkboxes take. Client-safe, import of types only.

import { NEGOTIATION_CALL_STAGES, type DealStage } from "@/lib/deals/types";

/**
 * A participation in play whose deal may still change hands or date: its
 * deal before the accord, or none yet (transmit_participations opens it).
 * A stopped deal is not reopened from here (« Ouvrir un nouveau deal »); one
 * the reader does not see is left to the database.
 */
export function participationDealEditable(
  deal: { stage: DealStage } | null,
): boolean {
  return (
    deal === null ||
    (NEGOTIATION_CALL_STAGES as readonly string[]).includes(deal.stage)
  );
}
