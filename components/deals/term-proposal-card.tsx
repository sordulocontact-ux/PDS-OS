"use client";

import { ObjectiveCheckBadge } from "@/components/deals/objective-check-line";
import { ProposalSource } from "@/components/deals/proposal-source";
import { TermProposalActions } from "@/components/deals/term-proposal-actions";
import { TermValueView } from "@/components/deals/term-value";
import { StatusDot } from "@/components/ui/status-dot";
import type { DealCallProposal } from "@/lib/deals/call-queries";
import type { DealObjective } from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import { TERM_VALUES, type TermFormat } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { proposalTone } from "@/lib/ui/state-tones";

const t = dealTerms;

export type TermProposal = Extract<DealCallProposal, { kind: "term" }>;

/**
 * A term PO read in a call, to check (proto « Parcours d'un deal » v5,
 * `termCard`): its label and whether it is within the objective in a pill,
 * the value read, the passage it comes from (ProposalSource), then
 * « À vérifier » as a state and « Confirmer », « Modifier », « Écarter » in
 * icons for whoever writes the deal (Sacha 02/12/2026). Nothing is written until a person does (rule 6).
 */
export function TermProposalCard({
  dealId,
  label,
  format,
  proposal,
  objective,
  canWrite,
  onEdit,
  withCall = true,
}: {
  dealId: string;
  label: string;
  format: TermFormat;
  proposal: TermProposal;
  objective: DealObjective | null;
  canWrite: boolean;
  onEdit: () => void;
  // The call beside the passage: only when the page's terms come from
  // several calls (ProposalSource).
  withCall?: boolean;
}) {
  const complete = TERM_VALUES[format].safeParse(proposal.value).success;
  const check = checkAgainstObjective(
    { key: proposal.termKey, value: proposal.value, state: proposal.state },
    objective,
  );
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4">
      <span className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-caption text-[color:var(--text-secondary)]">
          {label}
        </span>
        {check && <ObjectiveCheckBadge check={check} />}
      </span>
      <span className="text-body-md font-semibold break-words">
        <TermValueView format={format} value={proposal.value} />
      </span>
      <ProposalSource proposal={proposal} withCall={withCall} />
      {/* « À vérifier » as the checked cards' state, discreet, the gestures
          on its right (Sacha 02/12/2026). */}
      <span className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-1">
        <StatusDot
          tone={proposalTone.proposed}
          label={t.proposal.toCheck}
          showLabel
        />
        {canWrite && (
          <TermProposalActions
            dealId={dealId}
            proposal={proposal}
            label={label}
            complete={complete}
            onEdit={onEdit}
          />
        )}
      </span>
    </div>
  );
}
