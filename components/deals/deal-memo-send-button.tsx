"use client";

import { FormMessage } from "@/components/auth/form-message";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { Button } from "@/components/ui/button";
import { sendMemoToDirection } from "@/lib/deals/memo-circuit-actions";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

const t = dealMemos.circuit;

/**
 * « Envoyer le deal memo à la direction »: the photo of the terms becomes
 * the memo's next version, for the direction to validate. In « Maintenant »
 * (the main button) and beside the title of the section « Deal memo » while
 * its negotiator rewrites it (Sacha 17/12/2026: one sends it from where one
 * reads it). Its error said under it.
 */
export function DealMemoSendButton({
  dealId,
  said,
  variant = "default",
  size = "default",
}: {
  dealId: string;
  said: MemoSaid;
  variant?: "default" | "outline";
  size?: "default" | "sm";
}) {
  const { pending, error, run } = useDealMemoGesture();
  return (
    <span className="flex flex-col items-start gap-1.5">
      <Button
        variant={variant}
        size={size}
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() => run(() => sendMemoToDirection(dealId), said)}
      >
        {t.toDirection}
      </Button>
      {error && <FormMessage kind="error">{error}</FormMessage>}
    </span>
  );
}
