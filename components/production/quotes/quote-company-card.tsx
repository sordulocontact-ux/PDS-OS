import { ProviderLinkButton } from "@/components/production/post/provider-link-button";
import { AddQuoteButton } from "@/components/production/quotes/add-quote-button";
import { PersonLinkCard } from "@/components/ui/person-link-card";
import { productionQuotes } from "@/lib/i18n/fr/production-quotes";
import type { ProviderLinkState } from "@/lib/production/post/types";
import type { Holder } from "@/lib/production/sheet";

const fr = { productionQuotes };

const t = fr.productionQuotes.waiting;

/**
 * The quote awaited from the production company (audit du parcours
 * Marketing, 04/12/2026, lot 4; whom one waits for is said by the step):
 * the company as the card of its private link `/p/…` — sent by e-mail by PDS OS when its
 * address is known, sent again, opened or not — and a way out of the wait:
 * « Déposer le devis à sa place » (received by e-mail, from a phone call).
 * Changing the company is the line « Qui produit ? » above.
 */
export function QuoteCompanyCard({
  projectId,
  sheetId,
  company,
  link,
  canOrganize,
}: {
  projectId: string;
  sheetId: string;
  company: Holder;
  link: ProviderLinkState | null;
  canOrganize: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <PersonLinkCard
        name={company.name}
        line={t.line}
        state={!link ? "none" : link.lastOpenedAt ? "opened" : "sent"}
        url={null}
        tools={
          canOrganize && (
            <ProviderLinkButton
              projectId={projectId}
              sheetId={sheetId}
              holder={company}
              link={link}
              renew
            />
          )
        }
        empty={
          canOrganize && (
            <ProviderLinkButton
              projectId={projectId}
              sheetId={sheetId}
              holder={company}
              link={null}
              label={t.send}
            />
          )
        }
      >
        {canOrganize && (
          <div>
            <AddQuoteButton
              projectId={projectId}
              sheetId={sheetId}
              label={t.depositInstead}
            />
          </div>
        )}
      </PersonLinkCard>
    </div>
  );
}
