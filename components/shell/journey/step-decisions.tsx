import { StepSection } from "@/components/shell/journey/step-section";
import { FactRow, FactRows } from "@/components/ui/fact-row";

export type StepDecision = {
  key: string;
  label: string;
  // Where it is decided: a page, or a gesture of the step (a side sheet
  // opened on it, a section scrolled to).
  href?: string;
  onClick?: () => void;
};

/**
 * « À décider » at the head of a step that is reviewed before it is
 * validated (PDS MIC 3, 04, a rule for every module: « mettre les éléments
 * réellement bloquants en tête, puis permettre de corriger directement »):
 * one line per decision, each leading where it is decided, their number by
 * the title. Nothing at all when there is none. The Confirmation juridique
 * and the Brief du Master.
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
    <StepSection
      title={title}
      aside={
        <span className="text-[length:var(--type-micro)] text-[color:var(--text-secondary)] tabular-nums">
          {items.length}
        </span>
      }
    >
      <FactRows>
        {items.map((d) => (
          <FactRow
            key={d.key}
            value={d.label}
            href={d.href}
            onClick={d.onClick}
            hrefLabel={act}
          />
        ))}
      </FactRows>
    </StepSection>
  );
}
