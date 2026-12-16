"use client";

import { useState, type ReactNode } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TermRightsFields } from "@/components/deals/term-rights-fields";
import { TermSplitFields } from "@/components/deals/term-split-fields";
import { TermValueFields } from "@/components/deals/term-value-fields";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { setDealTerm } from "@/lib/deals/term-actions";
import { termLabel } from "@/lib/deals/term-format";
import { readTermValue } from "@/lib/deals/term-input";
import type { RightsValue } from "@/lib/deals/term-rights";
import {
  draftOf,
  rightsFromDraft,
  type RightsErrors,
} from "@/lib/deals/term-rights-input";
import {
  sharesFromRows,
  sharesMessage,
  startRows,
} from "@/lib/deals/term-split-input";
import type { DealTerm, TermValue } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { dealTerms, deals };

/**
 * « Modifier » a term of a deal (BIZ 3): its value in its format, prefilled
 * with the current one — a split line by line, each party named
 * (TermSplitFields), the artist's rights field by field (TermRightsFields).
 * No state to choose since 15/12/2026 (Sacha: what confirms an agreement
 * is the counterpart's answer to the deal memo): a term is written, or
 * emptied by « Effacer le terme ». A missing or wrong value turns red at
 * the first try, once, under its field; a message under the form counts
 * the fields only when several are missing (docs/DESIGN.md « Manques à la
 * validation »). Opened on a proposal of PO (BIZ 6): `term` carries the
 * proposed value, `source` the passage it was read in (proto fiche
 * `term`), saving applies `proposalId`.
 */
export function TermForm({
  dealId,
  term,
  artist = fr.dealTerms.parties.artistFallback,
  proposalId,
  source,
  onSaved,
  onDone,
}: {
  dealId: string;
  term: DealTerm;
  // The deal's artist, a party of a split.
  artist?: string;
  proposalId?: string;
  source?: ReactNode;
  // Only when the value was written (`onDone` also ends a cancel).
  onSaved?: () => void;
  onDone: () => void;
}) {
  const t = fr.deals.terms;
  const [rows, setRows] = useState(() =>
    term.format === "parties" ? startRows("parties", term.value, artist) : [],
  );
  const [draft, setDraft] = useState(() =>
    draftOf(term.format === "rights" ? (term.value as RightsValue) : null),
  );
  const [problem, setProblem] = useState<string | null>(null);
  const [rightsErrors, setRightsErrors] = useState<RightsErrors>({});
  const { pending, error, run } = useWriteSubmit(() => {
    onSaved?.();
    onDone();
  }, fr.deals.done.term);
  const clear = useWriteSubmit(onDone, fr.dealTerms.cleared);
  const label = termLabel(term);
  const missing = Object.keys(rightsErrors).length;
  // Emptied only from the term as the deal has it, not from PO's reading.
  const clearable = term.state !== "to_define" && !proposalId;

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        // A form opened from this one (a party, a contact) never submits it.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        let value: TermValue | null = null;
        let refused: string | null = null;
        let errors: RightsErrors = {};
        if (term.format === "parties") {
          const read = sharesFromRows("parties", rows);
          if ("problem" in read) refused = sharesMessage(read.problem);
          else value = read.value;
        } else if (term.format === "rights") {
          const read = rightsFromDraft(draft);
          if ("errors" in read) errors = read.errors;
          else value = read.value;
        } else {
          value = readTermValue(term.format, new FormData(event.currentTarget));
          if (value === null) refused = fr.deals.errors.termValueRequired;
        }
        setProblem(refused);
        setRightsErrors(errors);
        if (refused || Object.keys(errors).length > 0) {
          event.currentTarget
            .querySelector<HTMLElement>(
              "[data-term-value] :is(input, textarea, button)",
            )
            ?.focus();
          return;
        }
        run(() => setDealTerm({ dealId, key: term.key, value, proposalId }));
      }}
    >
      {source}
      <div data-term-value>
        <FormRows>
          {term.format === "parties" ? (
            <TermSplitFields
              id={`term-${term.key}`}
              format="parties"
              rows={rows}
              onChange={setRows}
              artist={artist}
              error={problem ?? undefined}
            />
          ) : term.format === "rights" ? (
            <TermRightsFields
              id={`term-${term.key}`}
              draft={draft}
              onChange={setDraft}
              errors={rightsErrors}
            />
          ) : (
            <TermValueFields
              id={`term-${term.key}`}
              format={term.format}
              value={term.value}
              label={label}
              error={problem ?? undefined}
            />
          )}
        </FormRows>
      </div>
      {missing > 1 && (
        <FormMessage kind="error">
          {fr.dealTerms.errors.missingCount(missing)}
        </FormMessage>
      )}
      {(error ?? clear.error) && (
        <FormMessage kind="error">{error ?? clear.error}</FormMessage>
      )}
      <DialogFormActions
        pending={pending || clear.pending}
        submitLabel={t.save}
        onCancel={onDone}
        secondary={
          clearable
            ? {
                label: fr.dealTerms.clear,
                onClick: () =>
                  clear.run(() =>
                    setDealTerm({ dealId, key: term.key, value: null }),
                  ),
              }
            : undefined
        }
      />
    </form>
  );
}
