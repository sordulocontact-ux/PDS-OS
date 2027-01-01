"use client";

import { useState } from "react";

import { TermAddButton } from "@/components/deals/term-add-button";
import { TermRow } from "@/components/deals/terms/term-row";
import { TermsFormProvider } from "@/components/deals/terms/terms-form-context";
import { TermsRead } from "@/components/deals/terms/terms-read";
import { TermsSend } from "@/components/deals/terms/terms-send";
import { Button } from "@/components/ui/button";
import { Rows } from "@/components/ui/rows";
import type { DealObjective } from "@/lib/deals/objective";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import { groupTerms, type TermProposal } from "@/lib/deals/term-groups";
import type { DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const t = dealNegotiation;

/**
 * The terms of a deal (Sacha, 01/01/2027, proto « Négocier un deal » v3, in
 * place of the three groups of cards, the guided review and the step-by-step
 * definition of 16/12/2026). For whoever negotiates, one form: every term in
 * its order with its control in sight, saved as it is filled; what PO read in
 * a call fills its term and waits under it for « Confirmer » or « Écarter ».
 * `send`: the memo PDS writes leaves from its foot. For the others, and once
 * the terms are frozen, the agreed ones line by line.
 */
export function DealTerms({
  dealId,
  terms,
  canWrite,
  artist = dealTerms.parties.artistFallback,
  proposals = [],
  sources = [],
  objective = null,
  send = null,
  negotiatedByOther = false,
}: {
  dealId: string;
  terms: DealTerm[];
  canWrite: boolean;
  // The deal's artist (Deal.artistName), a party of a split.
  artist?: string;
  // PO's term proposals from the deal's calls, still to check, oldest first.
  proposals?: TermProposal[];
  // The proposals a person confirmed, oldest first.
  sources?: TermProposal[];
  // The validated negotiation objective.
  objective?: DealObjective | null;
  // The deal memo PDS writes from these terms; `again`: after a request for
  // changes.
  send?: { said: MemoSaid; again: boolean } | null;
  // Someone else negotiates: the reader who may write (the direction) reads
  // the terms first, and changes them only once asked.
  negotiatedByOther?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  // Every passage from one call: its name once is enough, not on each term
  // (Sacha 02/12/2026); from several, each names its own.
  const withCall =
    new Set([...proposals, ...sources].map((p) => p.callId)).size > 1;
  const read = (
    <TermsRead
      terms={terms}
      sources={sources}
      withCall={withCall}
      objective={objective}
    />
  );
  if (!canWrite) return read;
  if (negotiatedByOther && !editing)
    return (
      <div className="flex flex-col items-start gap-3">
        <div className="w-full">{read}</div>
        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
          {t.edit}
        </Button>
      </div>
    );
  const groups = groupTerms(terms, proposals);
  const readings = new Map(
    groups.check.map((x) => [x.term.key, x.proposal] as const),
  );
  return (
    <TermsFormProvider>
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4">
        <h2 className="text-[length:var(--type-body-xl)] leading-[var(--type-body-xl-lh)] font-semibold">
          {send?.again ? t.titleAgain : t.title}
        </h2>
        <Rows>
          {terms.map((term) => (
            <TermRow
              key={term.key}
              dealId={dealId}
              term={term}
              proposal={readings.get(term.key) ?? null}
              withCall={withCall}
              artist={artist}
              objective={objective}
            />
          ))}
        </Rows>
        <div>
          <TermAddButton dealId={dealId} />
        </div>
        {send && (
          <TermsSend
            dealId={dealId}
            said={send.said}
            toConfirm={groups.check.map((x) => x.term.key)}
            written={groups.done.length > 0}
          />
        )}
      </div>
    </TermsFormProvider>
  );
}
