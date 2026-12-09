"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { nowHeading, nowSecondary } from "@/components/deals/now-classes";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { Button } from "@/components/ui/button";
import { sendMemoToDirection } from "@/lib/deals/memo-circuit-actions";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

const t = dealMemos.circuit;

/**
 * « Rédiger le deal memo » in « Maintenant », the negotiator's (proto
 * « Parcours d'un deal » v5, `nowCard` case `recap`): the memo is the photo
 * of the terms of the section « Négociation » below, so only its gesture is
 * here — « Envoyer le deal memo à la direction ». The terms PO read and no
 * one checked yet stop it, said in place with their number. `motif`: the
 * request for changes signed, above (ReturnCallout, given by the page);
 * `poRead`: what PO read in the call, before the first memo.
 */
export function DealMemoRecapNow({
  dealId,
  again,
  motif,
  toCheck,
  poRead,
  said,
}: {
  dealId: string;
  again: boolean;
  motif: React.ReactNode;
  // The terms PO read still to check (confirm, change, set aside).
  toCheck: number;
  poRead: boolean;
  said: MemoSaid;
}) {
  const { pending, error, run } = useDealMemoGesture();
  // Said once tried, with the number still to check: gone when none is.
  const [tried, setTried] = useState(false);
  const blocked = tried && toCheck > 0;
  return (
    <>
      {motif}
      <h2 className={nowHeading}>{again ? t.page.rewrite : t.page.write}</h2>
      {poRead && toCheck > 0 && (
        <p className={nowSecondary}>{t.page.poRead(toCheck)}</p>
      )}
      {blocked ? (
        <FormMessage kind="error">{t.page.termsToCheck(toCheck)}</FormMessage>
      ) : (
        error && <FormMessage kind="error">{error}</FormMessage>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => {
            setTried(true);
            if (toCheck === 0) run(() => sendMemoToDirection(dealId), said);
          }}
        >
          {t.toDirection}
        </Button>
      </div>
    </>
  );
}
