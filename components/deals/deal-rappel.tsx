import { DealCallProposals } from "@/components/deals/deal-call-proposals";
import { DealNextAction } from "@/components/deals/deal-next-action";
import { PageSection } from "@/components/shell/page-section";
import type { DealCallProposal } from "@/lib/deals/call-queries";
import type { Deal } from "@/lib/deals/types";
import { deals as t } from "@/lib/i18n/fr/deals";

/**
 * « Rappel » of a deal, in « Informations » beside its title (Sacha
 * 01/12/2026: no section of its own on the page any more, each stage shows
 * only what serves it): the note to oneself and its day, and PO's proposal
 * of it from a call. Nothing once the deal is signed or abandoned.
 */
export function DealRappel({
  deal,
  proposals,
}: {
  deal: Deal;
  proposals: DealCallProposal[];
}) {
  if (deal.stage === "signed" || deal.stage === "abandoned") return null;
  const next = proposals.filter((p) => p.kind === "next_action");
  return (
    <PageSection id="rappel" title={t.page.sections.next}>
      <div className="flex flex-col gap-3">
        {next.length > 0 && <DealCallProposals deal={deal} proposals={next} />}
        <DealNextAction deal={deal} proposed={next.length > 0} />
      </div>
    </PageSection>
  );
}
