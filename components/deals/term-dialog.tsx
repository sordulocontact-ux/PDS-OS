"use client";

import { ProposalSource } from "@/components/deals/proposal-source";
import { TermCustomForm } from "@/components/deals/term-custom-form";
import type { TermProposal } from "@/components/deals/term-proposal-card";
import { TermForm } from "@/components/deals/term-form";
import { FormDialog } from "@/components/ui/form-dialog";
import { termLabel } from "@/lib/deals/term-format";
import type { DealTerm, TermValue } from "@/lib/deals/terms";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { deals, dialogs };

/** What the dialog opens: a term (with PO's proposal it applies, if any). */
export type OpenTerm = { term: DealTerm; proposal?: TermProposal } | null;

/**
 * The fiche of a term (proto « Parcours d'un deal » v5, fiche `term`), in
 * the centred modal: « Modifier : Part du master », PO's passage on top when it opens
 * a proposal, then the term's own form; a term added by a person opens its
 * own form (label and what is agreed, « Retirer le terme »).
 */
export function TermDialog({
  dealId,
  artist,
  open,
  onClose,
  onSaved,
}: {
  dealId: string;
  artist: string;
  open: OpenTerm;
  onClose: () => void;
  // The term was written (not cancelled), by its own form.
  onSaved?: () => void;
}) {
  const term = open?.term;
  const label = term ? termLabel(term) : "";
  const custom =
    term?.format === "custom" && term.value
      ? (term.value as TermValue<"custom">)
      : null;
  return (
    <FormDialog
      // Centred, by the row it opens from, not the panel at the right: one
      // term is a short form, and the list stays in view (Sacha 17/12/2026).
      size="compact"
      open={open !== null}
      onOpenChange={(next) => !next && onClose()}
      title={term ? fr.deals.terms.editTitle(label) : ""}
      closeLabel={fr.dialogs.close}
    >
      {term &&
        (custom ? (
          <TermCustomForm
            dealId={dealId}
            term={{ key: term.key, label: custom.label, text: custom.text }}
            onDone={onClose}
          />
        ) : (
          <TermForm
            dealId={dealId}
            term={term}
            artist={artist}
            proposalId={open?.proposal?.id}
            source={
              open?.proposal && (
                <p className="text-body-sm">
                  <ProposalSource proposal={open.proposal} />
                </p>
              )
            }
            onSaved={onSaved}
            onDone={onClose}
          />
        ))}
    </FormDialog>
  );
}
