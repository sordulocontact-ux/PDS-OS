"use client";

import { FormMessage } from "@/components/auth/form-message";
import { nowHeading, nowSecondary } from "@/components/deals/now-classes";
import { useTermsFlow } from "@/components/deals/terms-flow";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { Button } from "@/components/ui/button";
import { sendMemoToDirection } from "@/lib/deals/memo-circuit-actions";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import type { termCounts } from "@/lib/deals/term-groups";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { deals } from "@/lib/i18n/fr/deals";

const t = dealMemos.circuit;
const n = dealNegotiation.now;

/**
 * « Maintenant » of the negotiator on the deal's terms (proto
 * docs/protos/negociation-deal.html, v1 to v3): one gesture, whichever the
 * terms call for first, counted by the code. PO read terms in a call: «
 * Vérifier les termes lus » (the guided review, in the page). Nothing agreed
 * yet: « Définir pas à pas » (a frame at the right). Otherwise the memo is
 * the photo of the terms of the section « Négociation » below: « Envoyer le
 * deal memo à la direction », with the terms still empty one click away.
 * `motif`: the request for changes signed, above (ReturnCallout, given by
 * the page).
 */
export function DealMemoRecapNow({
  dealId,
  again,
  motif,
  counts,
  written,
  said,
}: {
  dealId: string;
  again: boolean;
  motif: React.ReactNode;
  // The terms by group: PO's readings still to check, agreed, empty.
  counts: ReturnType<typeof termCounts>;
  // The keys of the terms written below.
  written: string[];
  said: MemoSaid;
}) {
  const { pending, error, run } = useDealMemoGesture();
  const flows = useTermsFlow();
  const labels = written.map((key) => deals.terms.labels[key] ?? key);
  if (counts.check > 0)
    return (
      <>
        {motif}
        <h2 className={nowHeading}>{n.check(counts.check)}</h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => flows?.start("review")}>
            {n.checkButton(counts.check)}
          </Button>
        </div>
      </>
    );
  if (counts.done === 0 && !again)
    return (
      <>
        {motif}
        <h2 className={nowHeading}>{n.define}</h2>
        {counts.todo > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => flows?.start("define")}>
              {n.defineButton}
            </Button>
          </div>
        )}
      </>
    );
  return (
    <>
      {motif}
      <h2 className={nowHeading}>{again ? t.page.rewrite : t.page.write}</h2>
      {labels.length > 0 && (
        <p className={nowSecondary}>{t.page.takes(labels)}</p>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => run(() => sendMemoToDirection(dealId), said)}
        >
          {t.toDirection}
        </Button>
        {counts.todo > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => flows?.start("define")}
          >
            {n.defineRest(counts.todo)}
          </Button>
        )}
      </div>
    </>
  );
}
