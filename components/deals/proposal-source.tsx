"use client";

import { useState } from "react";

import { TranscriptPassageDialog } from "@/components/calls/transcript-passage-dialog";
import type { DealCallProposal } from "@/lib/deals/call-queries";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { cn } from "@/lib/utils";
import { formatDay } from "@/lib/utils/day";

const fr = { dealTerms };

/**
 * Where a proposal of PO comes from (proto « Parcours d'un deal » v5,
 * `termCard`): « « on part sur du 50-50 sur le master » · Call du Jeu.
 * 10/12/2026 · Yanis Belkacem » — the passage, the call (a button that
 * opens its transcript on that very line, TranscriptPassageDialog, the page
 * staying), then who said it when the transcript says (none for Whisper).
 */
export function ProposalSource({
  proposal,
  withCall = true,
}: {
  proposal: DealCallProposal;
  // False when every term of the page comes from the same call (Sacha
  // 02/12/2026: « c'est toujours du call du Mer. 02/12, pourquoi le mettre
  // à chaque fois ? »): the passage itself opens the transcript.
  withCall?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const call = fr.dealTerms.proposal.call(formatDay(proposal.callAt));
  // Inline and left: a button is an inline block, its text centred on a
  // line of its own once it wraps (Sacha 23/11/2026).
  const link =
    "inline cursor-pointer text-left underline-offset-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]";
  return (
    <span className="text-caption break-words text-[color:var(--text-secondary)]">
      {withCall ? (
        <>
          « {proposal.quote} » ·{" "}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className={cn(link, "underline")}
          >
            {call}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={fr.dealTerms.proposal.openPassage(call)}
          className={cn(link, "hover:underline")}
        >
          « {proposal.quote} »
        </button>
      )}
      {proposal.speaker && ` · ${proposal.speaker}`}
      <TranscriptPassageDialog
        open={open}
        onOpenChange={setOpen}
        callId={proposal.callId}
        title={proposal.callTitle || call}
        quote={proposal.quote}
      />
    </span>
  );
}
