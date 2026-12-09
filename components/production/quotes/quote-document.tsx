import { ButtonRoll, buttonVariants } from "@/components/ui/button";
import { DocumentCard } from "@/components/ui/document-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ToneCallout } from "@/components/ui/tone-callout";
import { formatEuros } from "@/lib/budget/types";
import { shortStamp } from "@/lib/calls/prep/dates";
import { productionQuotes } from "@/lib/i18n/fr/production-quotes";
import { quoteGap } from "@/lib/production/quotes/check";
import type { ProductionQuote } from "@/lib/production/quotes/queries";
import { formatShortDay } from "@/lib/utils/day";
import { cn } from "@/lib/utils";

const fr = { productionQuotes };

const t = fr.productionQuotes;

const row =
  "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 border-t border-[color:var(--border-hairline)] px-3.5 py-2.5 first:border-t-0";

/**
 * The current quote as a document (Sacha, 07/12/2026, proto quoteDoc):
 * « Devis de Lumen Films · V1 », the budget planned and « Voir le PDF » in
 * its head, its lines, then « Total » with the gap computed by code (« 600 €
 * HT sous le budget prévu »). Over the budget, a warning under the document
 * that never blocks. Read the same by whoever checks, decides or waits.
 */
export function QuoteDocument({
  quote,
  companyName,
  envelopeCents,
}: {
  quote: ProductionQuote;
  companyName: string;
  envelopeCents: number | null;
}) {
  const gap = quoteGap(quote.amountCents, envelopeCents);
  const said = [
    quote.note && t.said(quote.depositedBy ?? companyName, quote.note),
    quote.checkNote && t.said(quote.submittedBy ?? "—", quote.checkNote),
    quote.reason && t.said(quote.decidedBy ?? "—", quote.reason),
  ].filter((s): s is string => Boolean(s));
  const settled = quote.status === "rejected";
  return (
    <div className="flex flex-col gap-3">
      <DocumentCard
        name={t.doc.name(companyName, quote.number)}
        line={
          <>
            {t.deposited(
              quote.depositedBy ?? companyName,
              shortStamp(quote.depositedAt),
            )}
            {quote.submittedBy &&
              quote.submittedAt &&
              t.doc.checked(quote.submittedBy, shortStamp(quote.submittedAt))}
          </>
        }
        action={
          <span className="flex flex-wrap items-center gap-2">
            {settled && (
              <StatusBadge tone="danger">{t.status.rejected}</StatusBadge>
            )}
            {envelopeCents !== null && (
              <span className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
                {t.doc.planned(formatEuros(envelopeCents))}
              </span>
            )}
            {quote.url && (
              <a
                href={quote.url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ButtonRoll>{t.doc.pdf}</ButtonRoll>
              </a>
            )}
          </span>
        }
      >
        <div className="flex flex-col">
          <div className={row}>
            <span className="min-w-0 break-words">{quote.label}</span>
          </div>
          {quote.locBudgetCents !== null && (
            <div className={row}>
              <span>{t.doc.loc}</span>
              <span className="text-right whitespace-nowrap tabular-nums">
                {formatEuros(quote.locBudgetCents)}
              </span>
            </div>
          )}
          {quote.deliveryOn && (
            <div className={row}>
              <span>{t.doc.delivery}</span>
              <span className="text-right whitespace-nowrap tabular-nums">
                {formatShortDay(quote.deliveryOn, { bare: true })}
              </span>
            </div>
          )}
          {said.map((s) => (
            <p
              key={s}
              className={cn(
                row,
                "block text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]",
              )}
            >
              {s}
            </p>
          ))}
          <div className={cn(row, "bg-[var(--surface-soft)] font-semibold")}>
            <span>
              {t.doc.total}
              {gap !== null && gap < 0 && (
                <span className="font-normal text-[color:var(--text-secondary)]">
                  {" · "}
                  {t.doc.under(formatEuros(-gap))}
                </span>
              )}
            </span>
            <span className="text-right whitespace-nowrap tabular-nums">
              {formatEuros(quote.amountCents)}
            </span>
          </div>
        </div>
      </DocumentCard>
      {gap !== null && gap > 0 && (
        <ToneCallout tone="warning">{t.doc.over(formatEuros(gap))}</ToneCallout>
      )}
    </div>
  );
}
