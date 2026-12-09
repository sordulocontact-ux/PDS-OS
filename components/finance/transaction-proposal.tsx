"use client";

import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import {
  suggestionsFor,
  txState,
  type BankTransaction,
  type Candidate,
} from "@/lib/finance/reconcile";
import { reconcile } from "@/lib/i18n/fr/reconcile";
import { cn } from "@/lib/utils";
import { formatAmount } from "@/lib/utils/money";

const fr = { reconcile };

const amount = (cents: number) => formatAmount(cents, { ht: false });

/**
 * What a bank transaction settles already, or what PDS OS proposes it
 * settles (the same amount, a near day, the same party, the reference) with
 * « Valider ». `full`: under the transaction on a narrow screen, every word
 * shown (UX test of 15/11/2026: a truncated proposal was accepted blind);
 * else one line each, in its own column.
 */
export function TransactionProposal({
  tx,
  candidates,
  canManage,
  full = false,
  withAccept = true,
  onAccept,
}: {
  tx: BankTransaction;
  candidates: Candidate[];
  canManage: boolean;
  full?: boolean;
  // False where « Rattacher » is offered elsewhere.
  withAccept?: boolean;
  onAccept: (candidate: Candidate) => void;
}) {
  const t = fr.reconcile;
  const state = txState(tx);
  const line = full ? "whitespace-normal break-words" : "truncate";
  if (tx.matches.length > 0)
    return (
      <span className="grid min-w-0 gap-0.5 text-body-md">
        {tx.matches.map((m) => (
          <span key={m.id} className={line}>
            {t.matchedWith(m.label, amount(m.cents))}
          </span>
        ))}
      </span>
    );
  const best =
    state === "open" || state === "partial"
      ? suggestionsFor(tx, candidates)[0]
      : undefined;
  if (!best)
    return (
      <span className="text-[color:var(--text-secondary)]">
        {state === "ignored" ? (tx.ignoreReason ?? "") : t.noSuggestion}
      </span>
    );
  // In its column: the name only, what it is, its amount and why PDS OS
  // proposes it in the ⓘ (Sacha 30/11/2026: one fact per cell).
  if (!full)
    return (
      <span className="flex min-w-0 items-center gap-1">
        <span className="truncate text-body-md">{best.candidate.label}</span>
        <FactSourceHint
          label={[
            t.kinds[best.candidate.kind],
            amount(best.candidate.leftCents),
            ...best.reasons.map((r) => t.reasons[r]),
          ].join(" · ")}
        />
        {canManage && withAccept && (
          <Button
            type="button"
            size="xs"
            variant="outline"
            className="relative z-10 ml-2 shrink-0"
            onClick={() => onAccept(best.candidate)}
          >
            {t.accept}
          </Button>
        )}
      </span>
    );
  return (
    <span
      className={cn(
        "flex min-w-0 gap-3",
        full ? "flex-col items-start gap-2" : "items-center",
      )}
    >
      <span className="grid min-w-0 gap-0.5">
        <span className={cn(line, "text-body-md")}>
          {t.suggestion(best.candidate.label, amount(best.candidate.leftCents))}
        </span>
        <span
          className={cn(
            line,
            "text-caption text-[color:var(--text-secondary)]",
          )}
        >
          {[
            t.kinds[best.candidate.kind],
            ...best.reasons.map((r) => t.reasons[r]),
          ].join(" · ")}
        </span>
      </span>
      {canManage && withAccept && (
        <Button
          type="button"
          size="xs"
          variant="outline"
          className="relative z-10 shrink-0"
          onClick={() => onAccept(best.candidate)}
        >
          {t.accept}
        </Button>
      )}
    </span>
  );
}
