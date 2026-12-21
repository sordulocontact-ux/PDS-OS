"use client";

import { useState } from "react";

import { SettingsRow } from "@/components/settings/settings-row";
import { Input } from "@/components/ui/input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import { BRIEF_DELIVERABLES } from "@/lib/master-workflow/brief-types";

import { BriefChips, type BriefChip } from "./brief-chips";
import type { BriefFactsProps } from "./brief-facts";
import { joinFormats, parseFormats } from "./brief-formats";

const fr = { masterBrief, masterWorkflow };

const t = fr.masterBrief;
const labels = fr.masterWorkflow.brief.deliverables;
// The workflow's own results: always delivered.
const FIXED: readonly string[] = ["mix_final", "master_final"];

/**
 * « Livrables en plus » and « Formats de livraison » of the Brief, chips in
 * sight, each click saved at once. Mix final and Master final are always
 * delivered (chosen, not to change); the formats are the Distribution's by
 * default, the Brief keeping them as one line (`brief-formats.ts`). A format
 * outside the usual ones is added in « Autre format » (Entrée) and shows as
 * a chip like the others.
 */
export function BriefSheetDeliverables({ facts }: { facts: BriefFactsProps }) {
  const { brief, canEdit, projectId } = facts;
  const chosenFormats = parseFormats(
    brief.formats ?? facts.distributionFormats,
  );
  const formatKeys = [
    ...t.formatChoices,
    ...chosenFormats.filter((f) => !t.formatChoices.some((c) => c === f)),
  ];
  const deliverables: BriefChip[] = BRIEF_DELIVERABLES.map((key) => ({
    key,
    label: labels[key],
    fixed: FIXED.includes(key),
  }));
  const saveFormats = (formats: string[]) =>
    saveBriefFact(projectId, { formats: joinFormats(formats) });
  return (
    <>
      <SettingsRow
        label={t.rows.deliverables}
        description={t.rows.deliverablesHelp}
        stack
      >
        <BriefChips
          label={t.fields.deliverables}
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
        <div className="flex flex-col gap-3">
          <BriefChips
            label={t.fields.formats}
            chips={formatKeys.map((key) => ({ key, label: key }))}
            chosen={chosenFormats}
            readOnly={!canEdit}
            onChange={saveFormats}
          />
          {canEdit && (
            <OtherFormat
              chosen={chosenFormats}
              onAdd={(format) => saveFormats([...chosenFormats, format])}
            />
          )}
        </div>
      </SettingsRow>
    </>
  );
}

/** « Autre format »: a format outside the usual ones, added with Entrée. */
function OtherFormat({
  chosen,
  onAdd,
}: {
  chosen: string[];
  onAdd: (format: string) => ReturnType<typeof saveBriefFact>;
}) {
  const [text, setText] = useState("");
  const { error, run } = useWriteSubmit(() => setText(""), t.changed);
  const add = () => {
    const format = text.trim().replace(/\s*[·;]\s*/g, " ");
    if (!format) return;
    if (chosen.includes(format)) return setText("");
    run(() => onAdd(format));
  };
  return (
    <div className="flex flex-col gap-1.5">
      <Input
        value={text}
        maxLength={80}
        placeholder={t.rows.otherFormat}
        aria-label={t.rows.otherFormat}
        aria-invalid={error ? true : undefined}
        className="h-10 max-w-72"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          add();
        }}
      />
      {error && <p className="text-xs font-medium text-error">{error}</p>}
    </div>
  );
}
