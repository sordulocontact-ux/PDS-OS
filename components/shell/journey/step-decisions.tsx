"use client";

import { StepSection } from "@/components/shell/journey/step-section";
import { FactRow, FactRows } from "@/components/ui/fact-row";

import { goToField } from "./go-to-field";

export type StepDecision = {
  key: string;
  label: string;
  // Where it is decided: a page, a gesture of the step (a side sheet
  // opened on it), or `target`: the id of the field in the step, opened
  // and focused (goToField), never its section only (audit of 29/11/2026).
  href?: string;
  onClick?: () => void;
  target?: string;
};

/**
 * « À décider » at the head of a step that is reviewed before it is
 * validated (PDS MIC 3, 04, a rule for every module: « mettre les éléments
 * réellement bloquants en tête, puis permettre de corriger directement »):
 * one line per decision, each leading where it is decided, no count by the title (it
 * filters nothing). Nothing at all when there is none. A click lands on
 * the decision itself, opened and focused: the Confirmation juridique opens
 * the title's sheet on it, the Cadrage its question in place, the Brief du
 * Master its field (`target`).
 */
export function StepDecisions({
  title,
  act,
  items,
}: {
  title: string;
  // The lines' words for a screen reader (« Décider »).
  act: string;
  items: StepDecision[];
}) {
  if (items.length === 0) return null;
  return (
    <StepSection title={title}>
      <FactRows>
        {items.map(({ key, label, href, onClick, target }) => (
          <FactRow
            key={key}
            value={label}
            href={href}
            onClick={onClick ?? (target ? () => goToField(target) : undefined)}
            hrefLabel={act}
          />
        ))}
      </FactRows>
    </StepSection>
  );
}
