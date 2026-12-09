import { DealStageBadge } from "@/components/deals/deal-stage-badge";
import { OpenDealButton } from "@/components/legal/participations/open-deal-button";
import { buttonVariants } from "@/components/ui/button";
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
 * Malik Durand : conclure l'accord »); here, one card per guest: « Deal
 * d'Aya Nour », its stage, « Ouvrir le deal ». Without a deal: who opens
 * it, or « Ouvrir la négociation » when the viewer may.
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
    <ul className="flex flex-col gap-2.5">
      {deals.map((item) => (
        <li
          key={item.participationId}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[color:var(--border-hairline)] bg-card px-4 py-3"
        >
          <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-medium">
              {fr.legalCollective.son.deal(item.artist)}
            </span>
            {item.deal ? (
              <DealStageBadge deal={item.deal} />
            ) : (
              <span className="text-[color:var(--text-secondary)]">
                {item.offer ? t.none : t.opens(opener)}
              </span>
            )}
          </span>
          {item.deal ? (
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
          )}
        </li>
      ))}
    </ul>
  );
}
