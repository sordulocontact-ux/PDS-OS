"use client";

import { ProposalSource } from "@/components/deals/proposal-source";
import { TermProposalActions } from "@/components/deals/term-proposal-actions";
import { TermValueView } from "@/components/deals/term-value";
import { TERM_VALUES, type TermFormat } from "@/lib/deals/terms";
import type { TermProposal } from "@/lib/deals/term-groups";

export type { TermProposal };

/**
 * A term PO read in a call, in the group « À vérifier » (proto
 * docs/protos/negociation-deal.html, v1): its label, the value read, the
 * passage it comes from (ProposalSource), then « Confirmer », « Modifier »,
 * « Écarter » in words for whoever writes the deal. Neither a state (the
 * group says it) nor the objective's verdict (the objective's frame above
 * the groups says it, v4). Nothing is written until a person does (rule 6).
 */
export function TermProposalCard({
  dealId,
  label,
  format,
  proposal,
  canWrite,
  onEdit,
  withCall = true,
}: {
  dealId: string;
  label: string;
  format: TermFormat;
  proposal: TermProposal;
  canWrite: boolean;
  onEdit: () => void;
  // The call beside the passage: only when the page's terms come from
  // several calls (ProposalSource).
  withCall?: boolean;
}) {
  const complete = TERM_VALUES[format].safeParse(proposal.value).success;
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4">
      <span className="text-caption text-[color:var(--text-secondary)]">
        {label}
      </span>
      <span className="text-body-xl font-semibold break-words">
        <TermValueView format={format} value={proposal.value} />
      </span>
      <ProposalSource proposal={proposal} withCall={withCall} />
      {canWrite && (
        <div className="mt-auto pt-1">
          <TermProposalActions
            dealId={dealId}
            proposal={proposal}
            label={label}
            complete={complete}
            onEdit={onEdit}
          />
        </div>
      )}
    </div>
  );
}
