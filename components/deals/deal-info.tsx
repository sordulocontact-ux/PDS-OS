import type { ReactNode } from "react";

import { AssignDealButton } from "@/components/deals/assign-deal-button";
import { EMPTY_CELL } from "@/components/ui/data-table";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { negotiatorLabel } from "@/lib/deals/names";
import { awaitsAccord } from "@/lib/deals/project-groups";
import type { Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { todayInParis } from "@/lib/insights/dates";
import { overdueTone } from "@/lib/ui/state-tones";
import { formatDay } from "@/lib/utils/day";

const fr = { deals, pdsMic };

/** A value that opens its page. */
function Linked({ href, children }: { href: string; children: ReactNode }) {
  return (
    <ViewLink href={href} className="underline-offset-2 hover:underline">
      {children}
    </ViewLink>
  );
}

/**
 * What a deal is about and who negotiates it (BIZ 4), one line each with its
 * icon in one card (proto « Parcours d'un deal », prepSec; the same reading
 * as the negotiation objective under it, Sacha 01/12/2026): its kind, the label or brand it
 * is negotiated with (a link to the Réseau), project (a link only for
 * whoever sees the project), title, artist, the participation, the
 * negotiator (« Changer » for who assigns; not shown on one's own deal), the
 * date limit while the deal waits for its accord (PDS MIC, « Dépassée » in
 * the late tone once past). The contract has its own section (BIZ 7,
 * DealContract).
 */
export function DealInfo({
  deal,
  negotiators,
}: {
  deal: Deal;
  negotiators: Record<string, string> | null;
}) {
  const t = fr.deals.page.info;
  const title =
    deal.titleLabel ??
    (deal.titlePosition !== null
      ? fr.deals.name.title(deal.titlePosition)
      : null);
  return (
    <FactRows>
      <FactRow icon="kind" label={t.kind} value={fr.deals.kinds[deal.kind]} />
      {deal.counterpartName && deal.counterpartId && (
        <FactRow
          icon="contact"
          label={t.counterpart[deal.kind] ?? t.counterpart.label}
          value={
            <Linked href={routes.networkContact(deal.counterpartId)}>
              {deal.counterpartName}
            </Linked>
          }
        />
      )}
      {deal.projectTitle && (
        <FactRow
          icon="project"
          label={t.project}
          value={
            deal.projectVisible && deal.projectId ? (
              <Linked href={routes.project(deal.projectId)}>
                {deal.projectTitle}
              </Linked>
            ) : (
              deal.projectTitle
            )
          }
        />
      )}
      {title && <FactRow icon="master" label={t.title} value={title} />}
      {deal.artistName && deal.artistId && (
        <FactRow
          icon="artist"
          label={t.artist}
          value={
            <Linked href={routes.artist(deal.artistId)}>
              {deal.artistName}
            </Linked>
          }
        />
      )}
      {deal.participationStatus && (
        <FactRow
          icon="status"
          label={t.participation}
          value={
            fr.deals.page.participationStatuses[deal.participationStatus] ??
            deal.participationStatus
          }
        />
      )}
      {/* His own deal, which he may not give: no « Négocié par » (Ibé
          30/11/2026: « c'est lui qui négocie »). */}
      {!(deal.mine && !(deal.canAssign && negotiators)) && (
        <FactRow
          icon="person"
          label={t.assignee}
          value={negotiatorLabel(deal, EMPTY_CELL)}
          side={
            deal.canAssign && negotiators ? (
              <AssignDealButton
                dealId={deal.id}
                current={deal.assignee?.id ?? null}
                negotiators={negotiators}
              />
            ) : null
          }
        />
      )}
      {deal.dueOn && awaitsAccord(deal) && (
        <FactRow
          icon="date"
          label={fr.pdsMic.deadline}
          value={formatDay(deal.dueOn)}
          state={
            deal.dueOn < todayInParis()
              ? { tone: overdueTone, label: fr.pdsMic.late }
              : null
          }
        />
      )}
    </FactRows>
  );
}
