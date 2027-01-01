"use client";

import { IconPenWriting2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { ObjectiveCheckBadge } from "@/components/deals/objective-check-line";
import { TermCustomForm } from "@/components/deals/term-custom-form";
import {
  besideLabel,
  TermControl,
} from "@/components/deals/terms/term-control";
import { TermSaid } from "@/components/deals/terms/term-said";
import {
  termRowId,
  useTermsForm,
} from "@/components/deals/terms/terms-form-context";
import { useTermRow } from "@/components/deals/terms/use-term-row";
import { SettingsRow } from "@/components/settings/settings-row";
import { FormDialog } from "@/components/ui/form-dialog";
import { IconAction } from "@/components/ui/icon-action";
import {
  advanceText,
  rangeText,
  type DealObjective,
} from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import { displayTermValue } from "@/lib/deals/term-format";
import type { TermProposal } from "@/lib/deals/term-groups";
import { WRITTEN_STATE, type DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const t = dealNegotiation;

/** What the validated objective asks of a term, under its name. */
function goalOf(key: string, objective: DealObjective | null) {
  if (!objective) return undefined;
  if (key === "master_split") return t.goal.master(rangeText(objective.pds));
  if (key === "advance")
    return t.goal.advance(advanceText(objective.advanceMaxCents));
  return undefined;
}

/**
 * One term of a deal as a row: its name, what the objective asks, whether it
 * is out of it (computed by the code), its control in sight, and under it what
 * was said in the call while it is to confirm. A term a person added is
 * renamed or taken out from its pencil.
 */
export function TermRow({
  dealId,
  term,
  proposal,
  withCall,
  artist,
  objective,
}: {
  dealId: string;
  term: DealTerm;
  proposal: TermProposal | null;
  withCall: boolean;
  artist: string;
  objective: DealObjective | null;
}) {
  const { tried, incomplete, markIncomplete } = useTermsForm();
  const row = useTermRow(dealId, term, proposal);
  const [editing, setEditing] = useState(false);
  const id = `term-${term.key}`;
  const undecided = tried && proposal !== null;
  const error =
    row.error ??
    (undecided
      ? dealTerms.errors.undecided
      : tried && incomplete.has(term.key)
        ? dealTerms.errors.incomplete
        : null);
  const check = checkAgainstObjective(
    {
      key: term.key,
      value: row.value,
      state: row.value ? WRITTEN_STATE : "to_define",
    },
    objective,
  );
  const before =
    proposal && term.value ? displayTermValue(term.format, term.value) : null;
  const custom =
    term.format === "custom" && term.value && "label" in term.value
      ? term.value
      : null;
  const beside = besideLabel(term);
  return (
    <SettingsRow
      label={row.label}
      htmlFor={term.format === "text" && !beside ? id : undefined}
      // Out of it, the badge says what it asked: once is enough.
      description={
        check && !check.within ? undefined : goalOf(term.key, objective)
      }
      note={
        check && !check.within ? (
          <span className="pt-0.5">
            <ObjectiveCheckBadge check={check} />
          </span>
        ) : undefined
      }
      error={error}
      errorId={`${id}-error`}
      stack={!beside}
      action={
        custom && (
          <>
            <IconAction
              label={deals.terms.editTitle(custom.label)}
              icon={IconPenWriting2}
              variant="ghost"
              size="icon-sm"
              onClick={() => setEditing(true)}
            />
            <FormDialog
              size="compact"
              open={editing}
              onOpenChange={setEditing}
              title={deals.terms.editTitle(custom.label)}
              closeLabel={dialogs.close}
            >
              <TermCustomForm
                dealId={dealId}
                term={{ key: term.key, label: custom.label, text: custom.text }}
                onDone={() => setEditing(false)}
              />
            </FormDialog>
          </>
        )
      }
      below={
        proposal && (
          <TermSaid
            proposal={proposal}
            withCall={withCall}
            before={before}
            error={undecided}
            pending={row.pending}
            onConfirm={row.confirm}
            onDismiss={row.dismiss}
          />
        )
      }
    >
      <div id={termRowId(term.key)}>
        <TermControl
          // A reading set aside or confirmed: the control starts again from
          // the term.
          key={proposal?.id ?? "term"}
          id={id}
          label={row.label}
          term={term}
          artist={artist}
          value={row.value}
          onChange={row.change}
          onIncomplete={(on) => markIncomplete(term.key, on)}
          invalid={Boolean(error) && !proposal}
          describedBy={error ? `${id}-error` : undefined}
        />
      </div>
    </SettingsRow>
  );
}
