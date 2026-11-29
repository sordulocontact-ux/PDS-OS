"use client";

import { StepDecisions } from "@/components/shell/journey/step-decisions";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import {
  BRIEF_ANCHORS,
  type BriefDecision,
} from "@/lib/master-workflow/brief-decisions";

import { BRIEF_FIELDS, briefDateField } from "./brief-fields";

const fr = { masterBrief };

/** The field a decision opens, else its section (an answer to add, the
 * dates proposed together). */
function targetOf(d: BriefDecision): string {
  if (d.key === "mix") return BRIEF_FIELDS.mix;
  if (d.key === "mastering") return BRIEF_FIELDS.mastering;
  if (d.key === "master-final") return briefDateField("masterFinalDue");
  // A creative director to ask: the question, not the field.
  if (d.key === "direction" && d.target === BRIEF_ANCHORS.direction)
    return BRIEF_FIELDS.direction;
  return d.target;
}

/**
 * « À décider » at the head of the Brief (PDS MIC 3, 04): what the owner
 * still decides, each line opening its field of the Brief, focused.
 */
export function BriefDecisions({ items }: { items: BriefDecision[] }) {
  const t = fr.masterBrief.decisions;
  return (
    <StepDecisions
      title={t.title}
      act={t.act}
      items={items.map((d) => ({
        key: d.key,
        label: d.label,
        target: targetOf(d),
      }))}
    />
  );
}
