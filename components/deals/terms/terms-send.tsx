"use client";

import { FormMessage } from "@/components/auth/form-message";
import {
  termRowId,
  useTermsForm,
} from "@/components/deals/terms/terms-form-context";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { goToField } from "@/components/shell/journey/go-to-field";
import { Button } from "@/components/ui/button";
import { sendMemoToDirection } from "@/lib/deals/memo-circuit-actions";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

/**
 * « Envoyer le deal memo à la direction » at the foot of the terms: the
 * memo's next version is the photo of them. What was said in a call is
 * confirmed or set aside first, a term begun is completed or emptied, and one
 * term at least is agreed: else each is in red in its row, counted here, the
 * focus on the first. A term on its way counts as written.
 */
export function TermsSend({
  dealId,
  said,
  toConfirm,
  written,
}: {
  dealId: string;
  said: MemoSaid;
  // The terms with a reading to decide, in the order of the page.
  toConfirm: string[];
  written: boolean;
}) {
  const { tried, setTried, incomplete, saving } = useTermsForm();
  const { pending, error, run } = useDealMemoGesture();
  const held = [
    ...toConfirm,
    ...[...incomplete].filter((key) => !toConfirm.includes(key)),
  ];
  const send = () => {
    const first = held.find((key) => !saving.current.has(key));
    if (first) {
      setTried(true);
      const said = document
        .getElementById(termRowId(first))
        ?.closest("li")
        ?.querySelector<HTMLElement>("[data-term-confirm]");
      if (toConfirm.includes(first) && said) {
        said.scrollIntoView({ block: "center" });
        return said.focus({ preventScroll: true });
      }
      return goToField(termRowId(first));
    }
    if (!written && saving.current.size === 0) return setTried(true);
    run(() => sendMemoToDirection(dealId), said);
  };
  return (
    <div className="flex flex-col items-start gap-3 pt-2">
      {tried && held.length > 0 && (
        <FormMessage kind="error">
          {dealTerms.errors.toAnswer(held.length)}
        </FormMessage>
      )}
      {tried && held.length === 0 && !written && (
        <FormMessage kind="error">{dealTerms.errors.none}</FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={send}
      >
        {dealMemos.circuit.toDirection}
      </Button>
    </div>
  );
}
