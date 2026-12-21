"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { SettingsRow } from "@/components/settings/settings-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import { parseEurosToCents } from "@/lib/projects/schemas";
import { amountInput } from "@/lib/utils/money";

import { engineerOf, type BriefFactsProps } from "./brief-facts";

const fr = { masterBrief };

const t = fr.masterBrief;

const RATES = ["mixRateCents", "masteringRateCents"] as const;

/**
 * « Tarifs (internes) »: the mix's and the mastering's rate, two amounts in
 * sight with their « € », for the owner and the direction only
 * (`canSeeBudget`). Each engineer's usual rate of the Réseau shows while the
 * Brief has none (said under the label); each amount is saved when its field
 * is left.
 */
export function BriefSheetRates({ facts }: { facts: BriefFactsProps }) {
  const { brief, canEdit, projectId } = facts;
  if (!facts.canSeeBudget) return null;
  const mix = engineerOf(facts, brief.mixContactId, brief.mixPersonId);
  const masteringId = brief.masteringSameEngineer
    ? brief.mixContactId
    : brief.masteringContactId;
  // What PDS usually pays these engineers (Réseau, ticket § 4).
  const usual = {
    mixRateCents: brief.mixContactId
      ? (facts.usualRates[brief.mixContactId]?.mix ?? null)
      : null,
    masteringRateCents: masteringId
      ? (facts.usualRates[masteringId]?.mastering ?? null)
      : null,
  };
  const fromUsual = RATES.some((r) => brief[r] === null && usual[r] !== null);
  return (
    <SettingsRow
      label={t.sheet.rates}
      description={
        fromUsual ? t.sources.usualRate(mix?.name ?? "") : t.rows.ratesHelp
      }
    >
      <div className="grid w-72 max-w-full grid-cols-2 gap-3">
        {RATES.map((r) => (
          <RateField
            key={r}
            id={`brief-${r}`}
            label={
              r === "mixRateCents" ? t.sheet.rateMix : t.sheet.rateMastering
            }
            saved={brief[r]}
            shown={brief[r] ?? usual[r]}
            readOnly={!canEdit}
            onSave={(cents) => saveBriefFact(projectId, { [r]: cents })}
          />
        ))}
      </div>
    </SettingsRow>
  );
}

/** One amount in euros, saved when the field is left and its text changed. */
function RateField({
  id,
  label,
  saved,
  shown,
  readOnly,
  onSave,
}: {
  id: string;
  label: string;
  // What the Brief keeps, and what the field starts with (else the usual one).
  saved: number | null;
  shown: number | null;
  readOnly: boolean;
  onSave: (cents: number | null) => ReturnType<typeof saveBriefFact>;
}) {
  const initial = shown === null ? "" : amountInput(shown);
  const [draft, setDraft] = useState<{ base: number | null; text: string }>({
    base: saved,
    text: initial,
  });
  const [invalid, setInvalid] = useState(false);
  const { error, run } = useWriteSubmit(undefined, t.changed);
  // The Brief changed since (this amount saved): the field follows it.
  const text = draft.base === saved ? draft.text : initial;
  return (
    <Field
      id={id}
      name={id}
      label={label}
      suffix="€"
      inputMode="decimal"
      value={text}
      readOnly={readOnly}
      error={invalid ? t.errors.amount : (error ?? undefined)}
      onChange={(e) => {
        setInvalid(false);
        setDraft({ base: saved, text: e.target.value });
      }}
      onBlur={() => {
        if (text === initial) return;
        const cents = parseEurosToCents(text);
        if (cents === undefined) return setInvalid(true);
        run(() => onSave(cents));
      }}
    />
  );
}
