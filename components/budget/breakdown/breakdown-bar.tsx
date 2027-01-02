"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DecisionPanel } from "@/components/ui/decision-panel";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { BreakdownStatus } from "@/lib/budget/breakdown";
import {
  decideBreakdown,
  submitBreakdown,
  withdrawBreakdown,
} from "@/lib/budget/breakdown-actions";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { formatAmount } from "@/lib/utils/money";

const fr = { budgetBreakdown, dialogs };

/** What the owner does with the breakdown: send it, take it back, send it
 * again once changed. Over the budget, it asks first, and lets it go. */
export function OwnerActions({
  projectId,
  status,
  changed,
  overCents,
}: {
  projectId: string;
  status: BreakdownStatus;
  // Changed since it was approved.
  changed: boolean;
  // By how much it exceeds the budget; 0 within it.
  overCents: number;
}) {
  const t = fr.budgetBreakdown.review;
  const [asking, setAsking] = useState(false);
  const { pending, error, run } = useWriteSubmit(() => setAsking(false), "");
  const send = () => run(() => submitBreakdown(projectId), `${t.sent}.`);
  if (status === "approved" && !changed) return null;
  return (
    <div className="flex flex-col items-end gap-2">
      {status === "submitted" ? (
        <Button
          size="lg"
          variant="outline"
          disabled={pending}
          onClick={() =>
            run(() => withdrawBreakdown(projectId), `${t.withdrawn}.`)
          }
        >
          {t.withdraw}
        </Button>
      ) : (
        <Button
          size="lg"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() => (overCents > 0 ? setAsking(true) : send())}
        >
          {pending ? t.sending : status === "draft" ? t.send : t.resend}
        </Button>
      )}
      {error && !asking && <FormMessage kind="error">{error}</FormMessage>}
      {asking && (
        <ConfirmDialog
          open
          onOpenChange={setAsking}
          title={t.overTitle}
          description={t.overBody(formatAmount(overCents, { ht: false }))}
          cancelLabel={fr.dialogs.cancel}
          closeLabel={fr.dialogs.close}
          confirmLabel={t.overConfirm}
          pendingLabel={t.sending}
          pending={pending}
          error={error}
          onConfirm={send}
        />
      )}
    </div>
  );
}

/** The direction's answer: « Valider le découpage », or what to change. */
export function DirectionActions({
  projectId,
  seenCents,
}: {
  projectId: string;
  // The total on the screen: a line changed since is never approved unread.
  seenCents: number;
}) {
  const t = fr.budgetBreakdown.review;
  return (
    <DecisionPanel
      id="budget-breakdown"
      title={null}
      reasonInDialog
      commentLabel={t.reasonLabel}
      outcomes={[
        { kind: "approve", label: t.approve, done: `${t.approved}.` },
        { kind: "request_changes", done: `${t.changesAsked}.` },
      ]}
      onDecide={(kind, reason) =>
        decideBreakdown(projectId, {
          approve: kind === "approve",
          reason,
          seenCents,
        })
      }
    />
  );
}
