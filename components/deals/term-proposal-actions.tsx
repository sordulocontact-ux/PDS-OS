"use client";

import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dismissDealProposal } from "@/lib/deals/call-actions";
import { setDealTerm } from "@/lib/deals/term-actions";
import type { TermProposal } from "@/lib/deals/term-groups";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const fr = { dealTerms };

/** What a person decided on a term PO read. */
export type ProposalDecision = "ok" | "drop";

/**
 * The gestures on a term PO read, in words (« Confirmer », « Modifier »,
 * « Écarter »: never icons alone, Sacha 16/12/2026, proto « Négociation »
 * v1; they were icons since 02/12/2026): « Confirmer » writes it as read,
 * « Modifier » opens the term's form prefilled with it (`onEdit`),
 * « Écarter » sets it aside; `onDecided` hears the two that settle it here.
 * A value PO could only read in part (a split short of 100 %) cannot be
 * written as it is: « Confirmer » opens the form too. Only for whoever
 * writes the deal.
 */
export function TermProposalActions({
  dealId,
  proposal,
  label,
  complete,
  onEdit,
  onDecided,
  size = "sm",
}: {
  dealId: string;
  proposal: TermProposal;
  // The term's label, said by the toast.
  label: string;
  complete: boolean;
  onEdit: () => void;
  onDecided?: (decision: ProposalDecision) => void;
  size?: "sm" | "default";
}) {
  const t = fr.dealTerms.proposal;
  const apply = useWriteSubmit(() => onDecided?.("ok"), t.confirmed(label));
  const dismiss = useWriteSubmit(() => onDecided?.("drop"), t.dismissed);
  const pending = apply.pending || dismiss.pending;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size={size}
          variant="ghost"
          className="mr-auto"
          disabled={pending}
          aria-busy={dismiss.pending || undefined}
          onClick={() =>
            dismiss.run(() => dismissDealProposal(dealId, proposal.id))
          }
        >
          {t.dismiss}
        </Button>
        <Button
          size={size}
          variant="outline"
          disabled={pending}
          onClick={onEdit}
        >
          {t.edit}
        </Button>
        <Button
          size={size}
          disabled={pending}
          aria-busy={apply.pending || undefined}
          onClick={() =>
            complete
              ? apply.run(() =>
                  setDealTerm({
                    dealId,
                    key: proposal.termKey,
                    value: proposal.value,
                    proposalId: proposal.id,
                  }),
                )
              : onEdit()
          }
        >
          {t.confirm}
        </Button>
      </div>
      {(apply.error || dismiss.error) && (
        <span role="alert" className="text-caption text-destructive">
          {apply.error ?? dismiss.error}
        </span>
      )}
    </div>
  );
}
