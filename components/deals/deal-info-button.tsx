import { DealCalls } from "@/components/deals/deal-calls";
import { DealContacts } from "@/components/deals/deal-contacts";
import { DealInfo } from "@/components/deals/deal-info";
import { DealRappel } from "@/components/deals/deal-rappel";
import { PageSection } from "@/components/shell/page-section";
import { InfoButton } from "@/components/ui/info-button";
import {
  dealCallToHold,
  type DealCall,
  type DealCallProposal,
} from "@/lib/deals/call-queries";
import type { DealContact } from "@/lib/deals/contact-queries";
import type { DealWork } from "@/lib/deals/stage-views";
import type { Deal } from "@/lib/deals/types";
import { dealCalls } from "@/lib/i18n/fr/deal-calls";
import { dealContacts } from "@/lib/i18n/fr/deal-contacts";
import { deals as t } from "@/lib/i18n/fr/deals";

/**
 * « Informations » beside a deal's title, as on a project's overview (Sacha
 * 23/11/2026: the « Dossier » tab read again what « À faire » shows): what
 * the deal is about and who negotiates it (« Changer » for who assigns), its
 * people and calls when the stage's view open does not show them (`shown`,
 * VIEW_WORKS), and its « Rappel » (Sacha 01/12/2026: contacts and reminder
 * left the page): from every view. The contacts are written here.
 */
export function DealInfoButton({
  deal,
  negotiators,
  contacts,
  calls,
  proposals,
  shown,
}: {
  deal: Deal;
  negotiators: Record<string, string> | null;
  contacts: DealContact[];
  calls: DealCall[];
  // PO's proposals from the calls (the next action's feed « Rappel »).
  proposals: DealCallProposal[];
  shown: DealWork[];
}) {
  const s = t.page.sections;
  return (
    <InfoButton label={s.info} title={s.info}>
      <div className="flex flex-col gap-6">
        <DealInfo deal={deal} negotiators={negotiators} />
        <DealRappel deal={deal} proposals={proposals} />
        {/* Nothing to read and nothing to add: no empty section. */}
        {!shown.includes("contacts") &&
          (contacts.length > 0 || deal.canWrite) && (
            <PageSection id="infos-contacts" title={dealContacts.section}>
              <DealContacts
                dealId={deal.id}
                contacts={contacts}
                canWrite={deal.canWrite}
              />
            </PageSection>
          )}
        {/* The view's own calls are not read twice (« Calls », or the call
            still to hold in « Négociation »). */}
        {!shown.includes("calls") &&
          !(shown.includes("hold") && dealCallToHold(calls, deal.stage)) &&
          calls.length > 0 && (
            <PageSection id="infos-calls" title={dealCalls.section}>
              <DealCalls calls={calls} />
            </PageSection>
          )}
      </div>
    </InfoButton>
  );
}
