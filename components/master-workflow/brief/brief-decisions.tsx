"use client";

import { StepDecisions } from "@/components/shell/journey/step-decisions";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import type { BriefDecision } from "@/lib/master-workflow/brief-decisions";

const fr = { masterBrief };

/**
 * « À décider » at the head of the Brief (PDS MIC 3, 04): what the owner
 * still decides, each line taking them to its section of the Brief.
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
        onClick: () =>
          document
            .getElementById(d.target)
            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      }))}
    />
  );
}
