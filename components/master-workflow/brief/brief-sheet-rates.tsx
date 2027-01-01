"use client";

import { SettingsRow } from "@/components/settings/settings-row";
import { SavedAmount } from "@/components/ui/saved-amount";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";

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
          <SavedAmount
            key={r}
            id={`brief-${r}`}
            label={
              r === "mixRateCents" ? t.sheet.rateMix : t.sheet.rateMastering
            }
            saved={brief[r]}
            shown={brief[r] ?? usual[r]}
            readOnly={!canEdit}
            invalidMessage={t.errors.amount}
            doneMessage={t.changed}
            onSave={(cents) => saveBriefFact(projectId, { [r]: cents })}
          />
        ))}
      </div>
    </SettingsRow>
  );
}
