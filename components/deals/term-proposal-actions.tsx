"use client";

import { IconCheck, IconPenWriting2, IconXmark } from "nucleo-sharp-essential";

import { IconAction } from "@/components/ui/icon-action";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dismissDealProposal } from "@/lib/deals/call-actions";
import type { DealCallProposal } from "@/lib/deals/call-queries";
import { setDealTerm } from "@/lib/deals/term-actions";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const fr = { dealTerms };

type TermProposal = Extract<DealCallProposal, { kind: "term" }>;

/**
 * The gestures on a term PO read (proto « Parcours d'un deal » v5,
 * `termCard`; icons alone, their words in a tooltip, Sacha 02/12/2026):
 * « Confirmer » writes it as read, « Modifier » opens the
 * term's form prefilled with it (`onEdit`), « Écarter » sets it aside. A
 * value PO could only read in part (a split short of 100 %) cannot be
 * written as it is: « Confirmer » opens the form too.
 */
export function TermProposalActions({
  dealId,
  proposal,
  label,
  complete,
  onEdit,
}: {
  dealId: string;
  proposal: TermProposal;
  // The term's label, said by the toast.
  label: string;
  complete: boolean;
  onEdit: () => void;
}) {
  const t = fr.dealTerms.proposal;
  const apply = useWriteSubmit(undefined, t.confirmed(label));
  const dismiss = useWriteSubmit(undefined, t.dismissed);
  const pending = apply.pending || dismiss.pending;
  return (
    <span className="flex flex-col gap-1.5">
      <span className="flex flex-wrap items-center gap-2">
        <IconAction
          label={t.confirm}
          icon={IconCheck}
          variant="default"
          size="icon-sm"
          disabled={pending}
          busy={apply.pending}
          onClick={() =>
            complete
              ? apply.run(() =>
                  setDealTerm({
                    dealId,
                    key: proposal.termKey,
                    state: proposal.state,
                    value: proposal.value,
                    proposalId: proposal.id,
                  }),
                )
              : onEdit()
          }
        />
        <IconAction
          label={t.edit}
          icon={IconPenWriting2}
          size="icon-sm"
          disabled={pending}
          onClick={onEdit}
        />
        <IconAction
          label={t.dismiss}
          icon={IconXmark}
          variant="ghost"
          size="icon-sm"
          disabled={pending}
          busy={dismiss.pending}
          onClick={() =>
            dismiss.run(() => dismissDealProposal(dealId, proposal.id))
          }
        />
      </span>
      {(apply.error || dismiss.error) && (
        <span role="alert" className="text-caption text-destructive">
          {apply.error ?? dismiss.error}
        </span>
      )}
    </span>
  );
}
