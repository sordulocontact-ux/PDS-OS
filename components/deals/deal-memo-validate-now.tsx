"use client";

import type { ReactNode } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { nowHeading } from "@/components/deals/now-classes";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { Button } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import { ReasonForm } from "@/components/ui/reason-form";
import { validateDealMemo } from "@/lib/deals/memo-actions";
import { requestDealMemoChanges } from "@/lib/deals/memo-mail-actions";
import { MEMO_RESULT_AT, type MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

const t = dealMemos;

/**
 * « Valider le deal memo n° N » in « Maintenant », the direction's (proto
 * « Parcours d'un deal » v5, `nowCard` case `memo`): its terms read first,
 * each against the negotiation objective (`children`, MemoTermsCheck), then
 * « Valider le deal memo » or « Demander des modifications » — what must
 * change, written, goes back to the negotiator (ReasonForm).
 */
export function DealMemoValidateNow({
  dealId,
  memoId,
  number,
  validated,
  changes,
  children,
}: {
  dealId: string;
  memoId: string;
  number: number;
  // What the banner says after each decision.
  validated: MemoSaid;
  changes: MemoSaid;
  children: ReactNode;
}) {
  const { pending, error, run } = useDealMemoGesture();
  return (
    <>
      <h2 className={nowHeading}>{t.circuit.page.validate(number)}</h2>
      {children}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => run(() => validateDealMemo(dealId, memoId), validated)}
        >
          {t.circuit.page.validateButton}
        </Button>
        <DialogButton
          compact
          label={t.changes.button}
          size="default"
          title={t.changes.title}
        >
          {(close) => (
            <ReasonForm
              label={t.changes.reason}
              submitLabel={t.changes.button}
              doneMessage={t.changes.done}
              run={async (reason) => {
                const result = await requestDealMemoChanges(
                  dealId,
                  memoId,
                  reason,
                );
                // Said in « Maintenant », where the decision was made.
                return result.ok
                  ? { ...result, ...changes, at: MEMO_RESULT_AT }
                  : result;
              }}
              onDone={close}
            />
          )}
        </DialogButton>
      </div>
    </>
  );
}
