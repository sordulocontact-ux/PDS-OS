"use client";

import { useState, type ReactNode } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TermSplitFields } from "@/components/deals/term-split-fields";
import { TermValueFields } from "@/components/deals/term-value-fields";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { setDealTerm } from "@/lib/deals/term-actions";
import { termLabel } from "@/lib/deals/term-format";
import { readTermValue } from "@/lib/deals/term-input";
import {
  sharesFromRows,
  sharesMessage,
  startRows,
  type SplitFormat,
} from "@/lib/deals/term-split-input";
import {
  TERM_STATES,
  type DealTerm,
  type TermState,
  type TermValue,
} from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { dealTerms, deals };

const isSplit = (format: DealTerm["format"]): format is SplitFormat =>
  format === "parties" || format === "split";

/**
 * « Modifier » a term of a deal (BIZ 3): its state first (proposed by PDS,
 * counter-proposal, confirmed, to define), then its value in its format,
 * prefilled with the current one — a split line by line, each party named
 * (TermSplitFields). A missing or wrong value turns red at the first try
 * with its reason; « À définir » needs none. Opened on a proposal of PO
 * (BIZ 6): `term` carries the proposed value and state, `source` the
 * passage it was read in (proto fiche `term`), saving applies `proposalId`.
 */
export function TermForm({
  dealId,
  term,
  artist = fr.dealTerms.parties.artistFallback,
  proposalId,
  source,
  onDone,
}: {
  dealId: string;
  term: DealTerm;
  // The deal's artist, a party of a split.
  artist?: string;
  proposalId?: string;
  source?: ReactNode;
  onDone: () => void;
}) {
  const t = fr.deals.terms;
  const [state, setState] = useState<TermState>(
    term.state === "to_define" ? "pds_proposal" : term.state,
  );
  const [rows, setRows] = useState(() =>
    isSplit(term.format) ? startRows(term.format, term.value, artist) : [],
  );
  const [problem, setProblem] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(onDone, fr.deals.done.term);
  const label = termLabel(term);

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
        if (state !== "to_define" && isSplit(term.format)) {
          const read = sharesFromRows(term.format, rows);
          if ("problem" in read) refused = sharesMessage(read.problem);
          else value = read.value;
        } else if (state !== "to_define") {
          value = readTermValue(term.format, new FormData(event.currentTarget));
          if (value === null) refused = fr.deals.errors.termValueRequired;
        }
        setProblem(refused);
        if (refused) {
          event.currentTarget
            .querySelector<HTMLElement>("[data-term-value] input, textarea")
            ?.focus();
          return;
        }
        run(() =>
          setDealTerm({ dealId, key: term.key, state, value, proposalId }),
        );
      }}
    >
      {source}
      <FormRows>
        <ChipChoice
          name="state"
          legend={t.fields.state}
          required
          fill
          // « Proposition » once: its side kept as the term had it.
          options={TERM_STATES.filter((value) =>
            value === "pds_proposal"
              ? state !== "counter_proposal"
              : value === "counter_proposal"
                ? state === "counter_proposal"
                : true,
          ).map((value) => ({
            value,
            label: t.states[value],
          }))}
          value={state}
          onChange={(value) => value && setState(value)}
        />
        {state !== "to_define" &&
          (isSplit(term.format) ? (
            <div data-term-value>
              <TermSplitFields
                id={`term-${term.key}`}
                format={term.format}
                rows={rows}
                onChange={setRows}
                artist={artist}
                error={problem ?? undefined}
              />
            </div>
          ) : (
            <TermValueFields
              id={`term-${term.key}`}
              format={term.format}
              value={term.value}
              label={label}
              error={problem ?? undefined}
            />
          ))}
      </FormRows>
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.save}
        onCancel={onDone}
      />
    </form>
  );
}
