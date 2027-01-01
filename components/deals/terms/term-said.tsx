"use client";

import { ProposalSource } from "@/components/deals/proposal-source";
import { Button } from "@/components/ui/button";
import type { TermProposal } from "@/lib/deals/term-groups";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { cn } from "@/lib/utils";

const t = dealTerms.proposal;

/**
 * What was said in the call, under the control it fills (Sacha, 01/01/2027,
 * proto v3: never the empty field and its answer one under the other): the
 * words, opening their transcript, what the term said before if anything,
 * then « Confirmer » and « Écarter ». The only grey ground of the form.
 */
export function TermSaid({
  proposal,
  withCall,
  before,
  error,
  pending,
  onConfirm,
  onDismiss,
}: {
  proposal: TermProposal;
  // Several calls: each names its own.
  withCall: boolean;
  // The term as it was agreed, when the call says something else.
  before: string | null;
  // To decide, after a refused sending.
  error: boolean;
  pending: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-xl border border-transparent bg-[var(--surface-soft)] py-2 pr-2 pl-3.5",
        error && "border-error",
      )}
    >
      <p className="min-w-0 flex-1 basis-60 text-caption text-[color:var(--text-secondary)]">
        {t.said} <ProposalSource proposal={proposal} withCall={withCall} />
        {before && <span className="block">{t.before(before)}</span>}
      </p>
      <span className="flex gap-1">
        <Button
          size="sm"
          variant="outline"
          // Where a refused sending leads (TermsSend).
          data-term-confirm
          disabled={pending}
          onClick={onConfirm}
        >
          {t.confirm}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={pending}
          onClick={onDismiss}
        >
          {t.dismiss}
        </Button>
      </span>
    </div>
  );
}
