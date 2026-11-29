import { OpenDealButton } from "@/components/legal/participations/open-deal-button";
import { buttonVariants } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";

const fr = { legalContracts };

/** A guest of the title whose negotiation is not concluded, and where it
 * stands: its deal (the viewer sees it), else whether the viewer may open
 * one. */
export type AwaitingDeal = {
  participationId: string;
  artist: string;
  deal: { id: string; assignee: string | null } | null;
  // « Ouvrir un dossier » (openDealOffer): `again` after an abandoned one.
  offer: { again: boolean } | null;
};

/**
 * « Négociation avec X à conclure » in « Contrats du titre » (audit du
 * 29/11/2026: « En attente de l'accord de Malo Rive » said neither what
 * this accord was, nor who carried it, nor where): one line per guest, who
 * carries the Business negotiation and a link to it, « Ouvrir un dossier »
 * when there is none and the viewer may open it, else who opens it.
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
  const t = fr.legalContracts.agreements;
  return (
    <ul className="flex flex-col divide-y divide-[color:var(--border-hairline)] rounded-xl border border-[color:var(--border-hairline)] bg-card">
      {deals.map((item) => (
        <li
          key={item.participationId}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3.5 py-2.75"
        >
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium">
              {t.awaitingGuest(item.artist, null)}
            </span>
            <span className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
              {item.deal
                ? item.deal.assignee
                  ? t.deal.carried(item.deal.assignee)
                  : t.deal.unassigned
                : item.offer
                  ? t.deal.none
                  : t.deal.opens(opener)}
            </span>
          </span>
          {item.deal ? (
            <ViewLink
              href={routes.deal(item.deal.id)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t.deal.open}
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
