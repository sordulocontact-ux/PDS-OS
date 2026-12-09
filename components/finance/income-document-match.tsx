"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { IncomeMatch } from "@/lib/finance/document-reading";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const t = clientInvoices.document;

/**
 * At the head of the form: the invoice dropped is an expected income's
 * (found by the code, never by the AI). One gesture takes it there; saving
 * it as a new income stays possible, by going on with the form.
 */
export function IncomeDocumentMatch({
  match,
  pending,
  error,
  onUse,
}: {
  match: IncomeMatch;
  pending: boolean;
  error: boolean;
  onUse: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <ToneCallout
        tone="info"
        as="div"
        contentClassName="flex flex-col items-start gap-2"
      >
        {t.match(
          match.label,
          formatAmount(match.cents, { ht: false }),
          formatDay(match.expectedOn, { weekday: false }),
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={onUse}
        >
          {pending ? t.matching : t.useMatch}
        </Button>
      </ToneCallout>
      {error && <FormMessage kind="error">{t.matchFailed}</FormMessage>}
    </div>
  );
}
