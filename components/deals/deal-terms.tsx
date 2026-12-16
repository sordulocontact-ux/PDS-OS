"use client";

import { useState } from "react";

import { ObjectiveCheckBadge } from "@/components/deals/objective-check-line";
import { ProposalSource } from "@/components/deals/proposal-source";
import { TermAddButton } from "@/components/deals/term-add-button";
import { TermDialog, type OpenTerm } from "@/components/deals/term-dialog";
import {
  TermProposalCard,
  type TermProposal,
} from "@/components/deals/term-proposal-card";
import { TermValueView } from "@/components/deals/term-value";
import { FactCard, FactCards, FactSlot } from "@/components/ui/fact-card";
import type { DealObjective } from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import { termLabel } from "@/lib/deals/term-format";
import type { RightsValue } from "@/lib/deals/term-rights";
import type { DealTerm } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { rightsStatusTone } from "@/lib/ui/state-tones";

const fr = { dealTerms, deals };

export type { TermProposal };

/**
 * « Négociation », the terms of a deal (proto « Parcours d'un deal » v5,
 * `recapSec`): one card a term in the configured order, then the terms a
 * person added. A term PO read in a call is a card « À vérifier » with its
 * passage and « Confirmer », « Modifier », « Écarter » (TermProposalCard):
 * nothing PO reads is written before a person checks it (rule 6, 02/12/2026).
 * A written term: its value (a split one line a party), whether it is
 * within the objective, a pencil to change it; no state since 15/12/2026
 * (a term is written or empty), except the artist's rights, whose own
 * status Ibé asked (spec PDS of 15/12/2026).
 * The terms still to define are empty slots, « Définir » opens their own
 * form; « Ajouter un terme » adds one the configuration does not have
 * (TermAddButton, beside the section's title when the page puts it there).
 */
export function DealTerms({
  dealId,
  terms,
  canWrite,
  artist = fr.dealTerms.parties.artistFallback,
  proposals = [],
  sources = [],
  writtenOnly = false,
  withAdd = true,
  objective = null,
}: {
  dealId: string;
  terms: DealTerm[];
  canWrite: boolean;
  // The deal's artist (Deal.artistName), a party of a split.
  artist?: string;
  // The accord validated: the terms not written were not negotiated, their
  // empty slots are noise (Sacha 23/11/2026).
  writtenOnly?: boolean;
  // « Ajouter un terme » above the cards; false when the page puts
  // TermAddButton in the section's header (proto).
  withAdd?: boolean;
  // PO's term proposals from the deal's calls, still to check, oldest first.
  proposals?: TermProposal[];
  // The proposals a person confirmed, oldest first: the passage stays under
  // the value it gave while the term still says it.
  sources?: TermProposal[];
  // The validated negotiation objective: each term it sets says whether it
  // is within it (proto « Parcours d'un deal », cmpOf).
  objective?: DealObjective | null;
}) {
  const t = fr.deals.terms;
  const [open, setOpen] = useState<OpenTerm>(null);
  // A term read twice (two calls): the latest.
  const read = new Map(proposals.map((p) => [p.termKey, p]));
  const filled = terms.filter(
    (term) => term.state !== "to_define" || read.has(term.key),
  );
  // Every passage from one call: its name once is enough, not on each card
  // (Sacha 02/12/2026); from several, each card names its own.
  const withCall =
    new Set([...proposals, ...sources].map((p) => p.callId)).size > 1;
  const empty = writtenOnly
    ? []
    : terms.filter((term) => term.state === "to_define" && !read.has(term.key));

  return (
    <div className="flex flex-col gap-3">
      {withAdd && canWrite && !writtenOnly && (
        <div className="self-end">
          <TermAddButton dealId={dealId} />
        </div>
      )}
      <FactCards>
        {filled.map((term) => {
          const label = termLabel(term);
          const p = read.get(term.key);
          if (p)
            return (
              <TermProposalCard
                key={term.key}
                dealId={dealId}
                label={label}
                format={term.format}
                proposal={p}
                objective={objective}
                canWrite={canWrite}
                withCall={withCall}
                onEdit={() =>
                  setOpen({
                    term: { ...term, value: p.value, state: p.state },
                    proposal: p,
                  })
                }
              />
            );
          // PO's passage, while the term still says what it read.
          const said = sources.findLast(
            (s) =>
              s.termKey === term.key &&
              JSON.stringify(s.value) === JSON.stringify(term.value),
          );
          const rights =
            term.format === "rights" && term.value
              ? (term.value as RightsValue)
              : null;
          const check = checkAgainstObjective(term, objective);
          return (
            <FactCard
              key={term.key}
              label={label}
              badge={check && <ObjectiveCheckBadge check={check} />}
              note={
                said && <ProposalSource proposal={said} withCall={withCall} />
              }
              value={
                term.value ? (
                  <TermValueView format={term.format} value={term.value} />
                ) : (
                  t.states.to_define
                )
              }
              state={
                rights && {
                  tone: rightsStatusTone[rights.status],
                  label: fr.dealTerms.rights.statuses[rights.status],
                }
              }
              onEdit={canWrite ? () => setOpen({ term }) : undefined}
              editLabel={t.editTitle(label)}
            />
          );
        })}
        {empty.map((term) => {
          const label = termLabel(term);
          return (
            <FactSlot
              key={term.key}
              label={label}
              actionText={t.define}
              emptyLabel={t.states.to_define}
              onClick={canWrite ? () => setOpen({ term }) : undefined}
              actionLabel={canWrite ? t.editTitle(label) : undefined}
            />
          );
        })}
      </FactCards>
      <TermDialog
        dealId={dealId}
        artist={artist}
        open={open}
        onClose={() => setOpen(null)}
      />
    </div>
  );
}
