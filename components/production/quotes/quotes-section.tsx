import { EmptyNote } from "@/components/shell/empty-state";
import { ToneCallout } from "@/components/ui/tone-callout";
import { formatEuros } from "@/lib/budget/types";
import { shortStamp } from "@/lib/calls/prep/dates";
import { productionQuotes } from "@/lib/i18n/fr/production-quotes";
import type { ProductionQuote } from "@/lib/production/quotes/queries";
import { formatShortDay } from "@/lib/utils/day";

import { AddQuoteButton } from "./add-quote-button";
import { QuoteCheckForm } from "./quote-check-form";
import { QuoteDecisionForm } from "./quote-decision-form";
import { QuoteDocument } from "./quote-document";
import { QuoteRevisionForm } from "./quote-revision-form";
import { QuoteVersionList, type QuoteVersionView } from "./quote-version-row";

const fr = { productionQuotes };

const t = fr.productionQuotes;

/**
 * The quote (Sacha, 07/12/2026, proto quoteDoc): the active reference and
 * the revision asked, the current version as a document read by everyone,
 * then the gesture of the person looking — the line producer sends it to
 * the validator or asks a revision (nothing to tick), the budget validation
 * decides, whoever organises may ask a revision once validated. Earlier
 * versions folded below. What others wait for is said by the step.
 */
export function QuotesSection({
  projectId,
  sheetId,
  quotes,
  frame,
  external,
  companyName,
  validatorName,
  canOrganize,
  isValidator,
  revision,
  waiting = false,
}: {
  projectId: string;
  sheetId: string;
  quotes: ProductionQuote[];
  frame: {
    envelopeCents: number | null;
    shootDate: string | null;
    deliveryDate: string | null;
    shootDays: number;
  };
  external: boolean;
  companyName: string;
  validatorName: string | null;
  canOrganize: boolean;
  isValidator: boolean;
  revision: { reason: string; by: string | null; at: string } | null;
  // The company's card says the wait (QuoteCompanyCard): no empty list.
  waiting?: boolean;
}) {
  const last = quotes[0] ?? null;
  const active = quotes.find((q) => q.status === "approved") ?? null;
  const company = external ? companyName : t.byLink;
  const view = (q: ProductionQuote): QuoteVersionView => ({
    number: q.number,
    label: q.label,
    amountCents: q.amountCents,
    locBudgetCents: q.locBudgetCents,
    url: q.url,
    note: q.note,
    depositedBy: q.depositedBy ?? companyName,
    depositedAt: q.depositedAt,
    status: q.status,
    decidedBy: q.decidedBy,
    decidedAt: q.decidedAt,
    comments: [
      q.note && { who: q.depositedBy ?? companyName, text: q.note },
      q.checkNote && { who: q.submittedBy ?? "—", text: q.checkNote },
      q.reason && { who: q.decidedBy ?? "—", text: q.reason },
    ].filter((c): c is { who: string; text: string } => Boolean(c)),
  });
  // A quote in hand: nobody adds another meanwhile from here.
  const inHand = last?.status === "deposited" || last?.status === "submitted";
  return (
    <div className="flex flex-col gap-4">
      {active && (
        <ToneCallout tone="success">
          <b className="font-semibold">
            {t.active(active.number, formatEuros(active.amountCents))}
          </b>
          {t.activeBy(
            active.decidedBy ?? "—",
            shortStamp(active.decidedAt ?? active.depositedAt),
          )}
        </ToneCallout>
      )}
      {revision && (
        <ToneCallout tone="warning">
          <b className="font-semibold">
            {t.revision.asked(revision.by ?? "—", formatShortDay(revision.at))}
          </b>
          « {revision.reason} »
        </ToneCallout>
      )}
      {last ? (
        <QuoteDocument
          quote={last}
          companyName={companyName}
          envelopeCents={frame.envelopeCents}
        />
      ) : (
        !waiting && (
          <EmptyNote>
            {external ? t.empty.external(companyName) : t.empty.internal}
          </EmptyNote>
        )
      )}
      {last?.status === "deposited" && canOrganize && validatorName && (
        <QuoteCheckForm
          projectId={projectId}
          quoteId={last.id}
          number={last.number}
          validatorName={validatorName}
          companyName={company}
        />
      )}
      {last?.status === "submitted" && isValidator && (
        <QuoteDecisionForm
          projectId={projectId}
          quoteId={last.id}
          number={last.number}
        />
      )}
      {active && last === active && !revision && canOrganize && (
        <QuoteRevisionForm
          projectId={projectId}
          sheetId={sheetId}
          activeNumber={active.number}
          companyName={company}
        />
      )}
      {quotes.length > 1 && (
        <QuoteVersionList quotes={quotes.slice(1).map(view)} folded />
      )}
      {canOrganize && !waiting && !inHand && (
        <div>
          <AddQuoteButton projectId={projectId} sheetId={sheetId} />
        </div>
      )}
    </div>
  );
}
