"use client";

import { useMemo, useState } from "react";

import { TermAddButton } from "@/components/deals/term-add-button";
import { ObjectiveCheckBadge } from "@/components/deals/objective-check-line";
import { TermDefine } from "@/components/deals/term-define";
import { TermDialog, type OpenTerm } from "@/components/deals/term-dialog";
import { TermDoneCard } from "@/components/deals/term-done-card";
import { TermGroup } from "@/components/deals/term-group";
import {
  TermProposalCard,
  type TermProposal,
} from "@/components/deals/term-proposal-card";
import { TermReview } from "@/components/deals/term-review";
import { TermSlots } from "@/components/deals/term-slots";
import { useTermsFlow } from "@/components/deals/terms-flow";
import { useTermsFlowSource } from "@/components/deals/use-terms-flow-source";
import { Button } from "@/components/ui/button";
import { FactCards } from "@/components/ui/fact-card";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { DealObjective } from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import { termLabel } from "@/lib/deals/term-format";
import { groupTerms, outsideCount } from "@/lib/deals/term-groups";
import type { DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const fr = { dealNegotiation, dealTerms };

export type { TermProposal };

/**
 * « Négociation », the terms of a deal as « où on en est » (proto
 * docs/protos/negociation-deal.html, v1 to v4, Sacha 16/12/2026): three
 * counted groups (17/12/2026: no frame for the objective any more, a card
 * out of it says so with its badge). « À vérifier »: what PO read in a call, each with its
 * passage and « Confirmer · Modifier · Écarter » in words (nothing PO reads
 * is written before a person checks it, rule 6). « Convenu »: the written
 * terms (« N hors objectif » on the group, the verdict on the card out of
 * it). « À définir »: the terms still empty, as cards the size of the agreed
 * ones that open their form. « Ajouter un
 * terme » adds one the configuration does not have (TermAddButton, beside
 * the section's title when the page puts it there).
 * The two ways through the terms — the guided review (in the page, in place
 * of the groups) and the step-by-step definition (a frame at the right,
 * `TermDefine`) — start from « Maintenant » (the page's TermsFlowProvider),
 * or here (`startHere`) when the deal has no « Maintenant » for its terms.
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
  startHere = false,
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
  // « Ajouter un terme » on the last group's line.
  withAdd?: boolean;
  // The two flows' buttons on their groups: the deal's « Maintenant » does
  // not hold them.
  startHere?: boolean;
  // PO's term proposals from the deal's calls, still to check, oldest first.
  proposals?: TermProposal[];
  // The proposals a person confirmed, oldest first: the passage stays under
  // the value it gave while the term still says it.
  sources?: TermProposal[];
  // The validated negotiation objective (null: none, no frame).
  objective?: DealObjective | null;
}) {
  const t = fr.dealNegotiation.groups;
  const flows = useTermsFlow();
  const flow = canWrite ? (flows?.flow ?? null) : null;
  const [open, setOpen] = useState<OpenTerm>(null);
  const groups = useMemo(
    () => groupTerms(terms, proposals, writtenOnly),
    [terms, proposals, writtenOnly],
  );
  useTermsFlowSource(groups, canWrite);

  // Every passage from one call: its name once is enough, not on each card
  // (Sacha 02/12/2026); from several, each card names its own.
  const withCall =
    new Set([...proposals, ...sources].map((p) => p.callId)).size > 1;
  const edit = (term: DealTerm) => canWrite && setOpen({ term });
  const dialog = (
    <TermDialog
      dealId={dealId}
      artist={artist}
      open={open}
      onClose={() => setOpen(null)}
    />
  );

  if (flow?.kind === "review")
    return (
      <TermReview
        dealId={dealId}
        artist={artist}
        flow={flow}
        terms={terms}
        objective={objective}
      />
    );

  const outsideBadge = (term: DealTerm) => {
    const check = checkAgainstObjective(term, objective);
    return check && !check.within ? (
      <ObjectiveCheckBadge check={check} />
    ) : undefined;
  };
  const done = groups.done.map((term) => (
    <TermDoneCard
      key={term.key}
      term={term}
      said={sources.findLast(
        (s) =>
          s.termKey === term.key &&
          JSON.stringify(s.value) === JSON.stringify(term.value),
      )}
      withCall={withCall}
      badge={outsideBadge(term)}
      outlined={flows?.flash.includes(term.key) ?? false}
      onEdit={canWrite ? () => edit(term) : undefined}
    />
  ));
  const outside = outsideCount(groups.done, objective);
  // « Ajouter un terme » on the last group's line (Sacha 17/12/2026: the
  // section has no title of its own any more).
  const add =
    withAdd && canWrite && !writtenOnly ? (
      <TermAddButton dealId={dealId} />
    ) : null;
  const start = (kind: "review" | "define", label: string) =>
    startHere && canWrite ? (
      <Button size="sm" variant="outline" onClick={() => flows?.start(kind)}>
        {label}
      </Button>
    ) : null;

  return (
    <div className="flex flex-col gap-5">
      {flows?.banner && (
        <ToneCallout tone="success" role="status">
          {flows.banner}
        </ToneCallout>
      )}
      {writtenOnly ? (
        <FactCards>{done}</FactCards>
      ) : (
        <>
          {groups.check.length > 0 && (
            <TermGroup
              title={t.check}
              count={groups.check.length}
              action={start("review", fr.dealNegotiation.startReview)}
            >
              <FactCards>
                {groups.check.map(({ term, proposal }) => (
                  <TermProposalCard
                    key={term.key}
                    dealId={dealId}
                    label={termLabel(term)}
                    format={term.format}
                    proposal={proposal}
                    canWrite={canWrite}
                    withCall={withCall}
                    onEdit={() =>
                      setOpen({
                        term: {
                          ...term,
                          value: proposal.value,
                          state: proposal.state,
                        },
                        proposal,
                      })
                    }
                  />
                ))}
              </FactCards>
            </TermGroup>
          )}
          {groups.done.length > 0 && (
            <TermGroup
              title={t.done}
              count={groups.done.length}
              warn={outside > 0 ? fr.dealNegotiation.outside(outside) : null}
              action={groups.todo.length === 0 ? add : null}
            >
              <FactCards>{done}</FactCards>
            </TermGroup>
          )}
          {groups.todo.length > 0 && (
            <TermGroup
              title={t.todo}
              count={groups.todo.length}
              action={
                <span className="flex flex-wrap items-center gap-2">
                  {start("define", fr.dealNegotiation.startDefine)}
                  {add}
                </span>
              }
            >
              <TermSlots
                terms={groups.todo}
                onOpen={canWrite ? edit : undefined}
              />
            </TermGroup>
          )}
        </>
      )}
      {dialog}
      {flow?.kind === "define" && (
        <TermDefine
          flow={flow}
          terms={terms}
          dealId={dealId}
          ctx={{ artist, objective }}
        />
      )}
    </div>
  );
}
