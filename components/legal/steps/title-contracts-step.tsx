import { notFound, redirect } from "next/navigation";

import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { TitleContractNeedsForm } from "@/components/legal/title-contracts/title-contract-needs";
import {
  AwaitingDeals,
  type AwaitingDeal,
} from "@/components/legal/title-contracts/awaiting-deals";
import { can } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { scopeEntry } from "@/lib/legal/title-groups";
import { legalTitleLayout } from "@/lib/legal/title-layout";
import {
  legalProjectTitles,
  loadAwaitingAgreements,
  loadTitleContractNeeds,
  loadTitleContractProposals,
} from "@/lib/legal/title-contracts";
import { loadParticipationTracking } from "@/lib/legal/participation-tracking";
import { openDealOffer } from "@/lib/legal/participation-tracking-rules";
import { legalTitleContractsKey } from "@/lib/ui/legal-steps";

const fr = { legalContracts, legalDemarches };

/**
 * « Contrats du titre » (§ 3.4 of Ibé's 18/11/2026): the first step of a
 * collective's live title, where the Juridique confirms which contracts it
 * needs (production, image rights, publishing, beatmaker), ticked, then
 * recorded (each ticked when the title has its person, proposedKinds).
 * « En attente de l'accord » says which guests of the title are
 * not yet agreed (§ 3.5): their contract is not drafted before. An address
 * of no title of the project answers 404; a title that has no such step
 * (abandoned) opens its group, else the Juridique's entry.
 */
export async function TitleContractsStep({
  projectId,
  titleId,
}: {
  projectId: string;
  titleId: string;
}) {
  const [ctx, layout] = await Promise.all([
    legalJourneyContext(projectId),
    legalTitleLayout(projectId),
  ]);
  if (!layout || !layout.titleIds.includes(titleId)) notFound();
  const key = legalTitleContractsKey(titleId);
  const scope = layout.scopes.find((s) => s.titleId === titleId);
  if (!scope?.steps.some((s) => s.key === key)) {
    const first = scope && scopeEntry(scope);
    redirect(first?.href ?? routes.projectLegal(projectId));
  }
  const [needs, awaiting, titles, proposals, tracking] = await Promise.all([
    loadTitleContractNeeds(projectId),
    loadAwaitingAgreements(projectId),
    legalProjectTitles(projectId),
    loadTitleContractProposals(projectId),
    loadParticipationTracking(ctx.project, ctx.access),
  ]);
  // The other live titles still to confirm (« Confirmer pour les N titres »).
  const others = titles.filter(
    (title) =>
      title.id !== titleId &&
      title.status !== "abandoned" &&
      !needs.get(title.id)?.confirmed,
  ).length;
  const waiting = new Set(
    awaiting.guests
      .filter((guest) => guest.titles.some((title) => title.id === titleId))
      .map((guest) => guest.artistId),
  );
  // Each guest still to agree, with their negotiation in the Business
  // module (audit du 29/11/2026).
  const board = tracking.titles.find((title) => title.id === titleId);
  const deals: AwaitingDeal[] = (board?.participations ?? [])
    .filter((p) => waiting.has(p.artist.id))
    .map((p) => ({
      participationId: p.id,
      artist: p.artist.name,
      deal:
        p.deal && p.deal.stage !== "abandoned"
          ? { id: p.deal.id, assignee: p.deal.assignee }
          : null,
      offer: board
        ? openDealOffer({
            canCreate: tracking.canCreate,
            reach: tracking.dealReach,
            title: board,
            participation: p,
          })
        : null,
    }));
  const opener = ctx.project.ownerName
    ? fr.legalContracts.agreements.deal.opener(ctx.project.ownerName)
    : fr.legalDemarches.direction;
  return (
    <LegalStepFrame projectId={projectId} stepKey={key} titre={titleId}>
      {deals.length > 0 && (
        <AwaitingDeals
          deals={deals}
          titleLabel={scope.label}
          negotiators={tracking.negotiators}
          opener={opener}
        />
      )}
      <TitleContractNeedsForm
        projectId={projectId}
        titleId={titleId}
        needs={needs.get(titleId) ?? { confirmed: false, kinds: [] }}
        proposed={proposals.get(titleId) ?? []}
        canConfirm={can(ctx.access, "manage_legal")}
        others={others}
      />
    </LegalStepFrame>
  );
}
