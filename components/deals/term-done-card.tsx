"use client";

import type { ReactNode } from "react";

import { ProposalSource } from "@/components/deals/proposal-source";
import { TermValueView } from "@/components/deals/term-value";
import { FactCard } from "@/components/ui/fact-card";
import type { TermProposal } from "@/lib/deals/term-groups";
import { termLabel } from "@/lib/deals/term-format";
import type { RightsValue } from "@/lib/deals/term-rights";
import type { DealTerm } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { rightsStatusTone } from "@/lib/ui/state-tones";

const fr = { dealTerms, deals };

/**
 * A written term in the group « Convenu » (proto
 * docs/protos/negociation-deal.html, v1): its label, its value, the passage
 * of the call it was written from while it still says it, a pencil for
 * whoever writes the deal. No state (a term is written or empty since
 * 15/12/2026) except the artist's rights, whose own status Ibé asked (spec
 * PDS of 15/12/2026). Out of the objective, its verdict as a badge (`badge`);
 * within it, nothing. `outlined`: it has
 * just been changed by the review or the step-by-step definition.
 */
export function TermDoneCard({
  term,
  said,
  withCall,
  outlined,
  badge,
  onEdit,
}: {
  term: DealTerm;
  // PO's passage, while the term still says what it read.
  said: TermProposal | undefined;
  withCall: boolean;
  outlined: boolean;
  // « Hors objectif » when the term is out of the validated objective
  // (Sacha 17/12/2026: the objective's frame is gone, the card says it).
  badge?: ReactNode;
  // Absent: read only.
  onEdit?: () => void;
}) {
  const label = termLabel(term);
  const rights =
    term.format === "rights" && term.value ? (term.value as RightsValue) : null;
  return (
    <FactCard
      large
      label={label}
      className={outlined ? "zone-flash" : undefined}
      note={said && <ProposalSource proposal={said} withCall={withCall} />}
      value={
        term.value ? (
          <TermValueView format={term.format} value={term.value} />
        ) : (
          fr.deals.terms.states.to_define
        )
      }
      state={
        rights && {
          tone: rightsStatusTone[rights.status],
          label: fr.dealTerms.rights.statuses[rights.status],
        }
      }
      badge={badge}
      onEdit={onEdit}
      editLabel={fr.deals.terms.editTitle(label)}
    />
  );
}
