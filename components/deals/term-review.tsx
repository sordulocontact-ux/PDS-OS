"use client";

import { IconChevronLeft } from "nucleo-sharp-essential";
import { useEffect, useRef, useState } from "react";

import { ObjectiveCheckBadge } from "@/components/deals/objective-check-line";
import { ProposalSource } from "@/components/deals/proposal-source";
import { TermDialog, type OpenTerm } from "@/components/deals/term-dialog";
import { TermProposalActions } from "@/components/deals/term-proposal-actions";
import { TermValueView } from "@/components/deals/term-value";
import { useTermsFlow, type TermsFlow } from "@/components/deals/terms-flow";
import { useTermReview } from "@/components/deals/use-term-review";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { TilesProgress } from "@/components/ui/talk/tiles-progress";
import type { DealObjective } from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import { termLabel } from "@/lib/deals/term-format";
import { TERM_VALUES, type DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const t = dealNegotiation.review;

/**
 * The guided review of the terms PO read, in the page (Sacha 16/12/2026: not
 * in a frame, which would repeat the page): one card at a time, the thin bar
 * of segments (a term done opens again, its name in a tooltip), the term's
 * name, the value read large, where it stands against the objective, the
 * passage of the call, « Confirmer · Modifier · Écarter », then « Précédent »
 * and « Passer » (« Terminer » on the last). Each gesture is the card's own
 * write; deciding moves on. `onEdit` opens the term's form.
 */
export function TermReview({
  dealId,
  artist,
  flow,
  terms,
  objective,
}: {
  dealId: string;
  artist: string;
  flow: TermsFlow;
  terms: DealTerm[];
  objective: DealObjective | null;
}) {
  const flows = useTermsFlow();
  const r = useTermReview(flow);
  // The term's form, on PO's reading (then saving decides the card) or on
  // the term as written.
  const [open, setOpen] = useState<OpenTerm>(null);
  const title = useRef<HTMLHeadingElement>(null);
  // Each card takes the focus, the first one included (the page scrolls to it).
  useEffect(() => title.current?.focus(), [r.i]);

  const labelOf = (key: string) => {
    const term = terms.find((x) => x.key === key);
    return term ? termLabel(term) : key;
  };
  const term = terms.find((x) => x.key === r.key);
  const proposal = flow.proposals[r.key];
  if (!term || !proposal) return null;
  const label = termLabel(term);
  // Decided: the term as it is written now; set aside: PO's reading.
  const written =
    r.decision === "ok" || r.decision === "edit" ? term.value : null;
  const shown = written ?? proposal.value;
  const check = checkAgainstObjective(
    {
      key: term.key,
      value: shown,
      state: written ? term.state : proposal.state,
    },
    objective,
  );
  const last = r.i === r.n - 1;
  const onEdit = (proposed: boolean) =>
    setOpen(
      proposed
        ? {
            term: { ...term, value: proposal.value, state: proposal.state },
            proposal,
          }
        : { term },
    );

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <div>
        <Button variant="outline" size="sm" onClick={() => flows?.close()}>
          <IconChevronLeft aria-hidden />
          {t.back}
        </Button>
      </div>
      <TilesProgress
        list={r.segments.map((s) => ({ ...s, topic: labelOf(s.key) }))}
        current={r.key}
        label={t.progress}
        onGo={r.go}
      />
      <h2
        ref={title}
        tabIndex={-1}
        aria-live="polite"
        className="text-display-md text-balance outline-none"
      >
        {label}
      </h2>
      <div className="text-display-sm font-semibold break-words">
        <TermValueView format={term.format} value={shown} />
      </div>
      {check && (
        <div>
          <ObjectiveCheckBadge check={check} />
        </div>
      )}
      <blockquote className="border-l-2 border-[color:var(--border-default)] py-0.5 pl-3.5 text-body-md">
        <ProposalSource proposal={proposal} />
      </blockquote>
      {r.decision ? (
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge
            tone={r.decision === "drop" ? "neutral" : "success"}
            size="md"
          >
            {t.decided[r.decision]}
          </StatusBadge>
          {r.decision !== "drop" && (
            <Button variant="outline" size="sm" onClick={() => onEdit(false)}>
              {dealTerms.proposal.edit}
            </Button>
          )}
        </div>
      ) : (
        <TermProposalActions
          dealId={dealId}
          proposal={proposal}
          label={label}
          complete={TERM_VALUES[term.format].safeParse(proposal.value).success}
          size="default"
          onEdit={() => onEdit(true)}
          onDecided={r.decided}
        />
      )}
      <div className="flex items-center gap-2 pt-1">
        {r.i > 0 && (
          <Button
            variant="outline"
            aria-label={t.previous}
            onClick={r.previous}
          >
            <IconChevronLeft aria-hidden />
            <span className="max-sm:sr-only">{t.previous}</span>
          </Button>
        )}
        <span className="flex-1" />
        <Button variant="outline" onClick={r.next}>
          {last ? t.finish : t.pass}
        </Button>
      </div>
      <TermDialog
        dealId={dealId}
        artist={artist}
        open={open}
        onClose={() => setOpen(null)}
        onSaved={() => open?.proposal && r.decided("edit")}
      />
    </div>
  );
}
