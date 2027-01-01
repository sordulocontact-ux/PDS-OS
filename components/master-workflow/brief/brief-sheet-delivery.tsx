"use client";

import { SettingsRow } from "@/components/settings/settings-row";
import { SavedChips, type SavedChip } from "@/components/ui/saved-chips";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import { BRIEF_DELIVERABLES } from "@/lib/master-workflow/brief-types";
import { joinDotList, parseDotList } from "@/lib/utils/dot-list";

import type { BriefFactsProps } from "./brief-facts";

const fr = { masterBrief, masterWorkflow };

const t = fr.masterBrief;
const labels = fr.masterWorkflow.brief.deliverables;
// The workflow's own results: always delivered.
const FIXED: readonly string[] = ["mix_final", "master_final"];

/**
 * « Livrables en plus » and « Formats de livraison » of the Brief, chips in
 * sight, each click saved at once. Mix final and Master final are always
 * delivered (chosen, not to change); the formats are the Distribution's by
 * default, the Brief keeping them as one line (`lib/utils/dot-list.ts`). A format
 * outside the usual ones is added in « Autre format » (Entrée) and shows as
 * a chip like the others.
 */
export function BriefSheetDeliverables({ facts }: { facts: BriefFactsProps }) {
  const { brief, canEdit, projectId } = facts;
  const chosenFormats = parseDotList(
    brief.formats ?? facts.distributionFormats,
  );
  const formatKeys = [
    ...t.formatChoices,
    ...chosenFormats.filter((f) => !t.formatChoices.some((c) => c === f)),
  ];
  const deliverables: SavedChip[] = BRIEF_DELIVERABLES.map((key) => ({
    key,
    label: labels[key],
    fixed: FIXED.includes(key),
  }));
  const saveFormats = (formats: string[]) =>
    saveBriefFact(projectId, { formats: joinDotList(formats) });
  return (
    <>
      <SettingsRow
        label={t.rows.deliverables}
        description={t.rows.deliverablesHelp}
        stack
      >
        <SavedChips
          label={t.fields.deliverables}
          doneMessage={t.changed}
          chips={deliverables}
          chosen={brief.deliverables}
          readOnly={!canEdit}
          onChange={(keys) => saveBriefFact(projectId, { deliverables: keys })}
        />
      </SettingsRow>
      <SettingsRow
        label={t.fields.formats}
        description={t.rows.formatsHelp}
        stack
      >
        <SavedChips
          label={t.fields.formats}
          doneMessage={t.changed}
          chips={formatKeys.map((key) => ({ key, label: key }))}
          chosen={chosenFormats}
          readOnly={!canEdit}
          onChange={saveFormats}
          other={{ chip: t.rows.other, field: t.rows.otherFormat }}
        />
      </SettingsRow>
    </>
  );
}
