import { IconScale } from "nucleo-sharp-essential";

import { DealStageBadge } from "@/components/deals/deal-stage-badge";
import { OpenDealButton } from "@/components/legal/participations/open-deal-button";
import { buttonVariants } from "@/components/ui/button";
import { DocumentCard } from "@/components/ui/document-card";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import type { AgreementStatus, DealStage } from "@/lib/deals/types";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";

const fr = { legalCollective, legalContracts };

/** A guest of the son whose accord is not concluded, and where it stands:
 * its deal (the viewer sees it), else whether the viewer may open one. */
export type AwaitingDeal = {
  participationId: string;
  artist: string;
  deal: {
    id: string;
    stage: DealStage;
    agreementStatus: AgreementStatus | null;
  } | null;
  // « Ouvrir un dossier » (openDealOffer): `again` after an abandoned one.
  offer: { again: boolean } | null;
};

/**
 * « Accord de X » in a collective's son (proto « juridique-par-son »,
 * 03/12/2026): whom it waits for is the step's own line (« En attente de
 * Malik Durand : conclure l'accord »); here, one card per guest, the Deal
 * card of « Accords » (Sacha, 17/12/2026: as the Fiche's and the
 * Contrat's): « Deal d'Aya Nour », its stage as a pill, « Ouvrir le deal ».
 * Without a deal: who opens it, or « Ouvrir la négociation » when the
 * viewer may.
 */
export function AwaitingDeals({
  deals,
  titleLabel,
  negotiators,
  opener,
}: {
  deals: AwaitingDeal[];
  titleLabel: string;
  negotiators: Array<{ id: string; name: string }>;
  // Who may open a dossier, when the viewer may not (« la direction ou
  // Lina Haddad »).
  opener: string;
}) {
  const t = fr.legalContracts.agreements.deal;
  return (
    <>
      {deals.map((item) => (
        <DocumentCard
          key={item.participationId}
          // The Deals' icon in the navigation (lib/ui/nav-items.ts).
          icon={IconScale}
          name={fr.legalCollective.son.deal(item.artist)}
          badge={item.deal && <DealStageBadge deal={item.deal} />}
          line={item.deal ? undefined : item.offer ? t.none : t.opens(opener)}
          action={
            item.deal ? (
              <ViewLink
                href={routes.deal(item.deal.id)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {fr.legalCollective.son.openDeal}
              </ViewLink>
            ) : (
              item.offer && (
                <OpenDealButton
                  participationId={item.participationId}
                  artist={item.artist}
                  title={titleLabel}
                  again={item.offer.again}
                  negotiators={negotiators}
                />
              )
            )
          }
        />
      ))}
    </>
  );
}
