"use client";

import { useState } from "react";

import { useTermsForm } from "@/components/deals/terms/terms-form-context";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dismissDealProposal } from "@/lib/deals/call-actions";
import { setDealTerm } from "@/lib/deals/term-actions";
import { termLabel } from "@/lib/deals/term-format";
import type { TermProposal } from "@/lib/deals/term-groups";
import { TERM_VALUES, type DealTerm, type TermValue } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";

/**
 * One term in the form: what its control shows and where a change goes.
 * Nothing read by PO on it: a change is saved at once. PO read it in a call:
 * the control shows that reading, a change corrects it and stays here until
 * « Confirmer » writes it (rule 6: nothing PO reads is written before a
 * person does); « Écarter » gives the term back as it was.
 */
export function useTermRow(
  dealId: string,
  term: DealTerm,
  proposal: TermProposal | null,
) {
  const { saving, markIncomplete } = useTermsForm();
  const [corrected, setCorrected] = useState<{
    id: string;
    value: TermValue | null;
  } | null>(null);
  const [refused, setRefused] = useState<string | null>(null);
  const label = termLabel(term);
  const save = useWriteSubmit(undefined, deals.done.term);
  const confirm = useWriteSubmit(
    undefined,
    dealTerms.proposal.confirmed(label),
  );
  const dismiss = useWriteSubmit(undefined, dealTerms.proposal.dismissed);
  const write = async (value: TermValue | null, proposalId?: string) => {
    saving.current.add(term.key);
    try {
      return await setDealTerm({ dealId, key: term.key, value, proposalId });
    } finally {
      saving.current.delete(term.key);
    }
  };
  const value = !proposal
    ? term.value
    : corrected?.id === proposal.id
      ? corrected.value
      : (proposal.value as TermValue);
  return {
    label,
    value,
    pending: save.pending || confirm.pending || dismiss.pending,
    error: refused ?? save.error ?? confirm.error ?? dismiss.error,
    change: (next: TermValue | null) => {
      setRefused(null);
      if (proposal) return setCorrected({ id: proposal.id, value: next });
      if (next === null && term.value === null) return;
      save.run(() => write(next));
    },
    confirm: () => {
      if (!proposal) return;
      // A reading PO could only make in part (a split short of 100 %).
      if (!TERM_VALUES[term.format].safeParse(value).success)
        return setRefused(dealTerms.errors.incomplete);
      setRefused(null);
      confirm.run(() => write(value, proposal.id));
    },
    dismiss: () => {
      if (!proposal) return;
      setRefused(null);
      markIncomplete(term.key, false);
      dismiss.run(() => dismissDealProposal(dealId, proposal.id));
    },
  };
}
