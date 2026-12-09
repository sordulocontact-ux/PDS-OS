"use client";

import { ChoiceCards } from "@/components/ui/choice-cards";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

export type YesNo = "yes" | "no" | "later";

/**
 * THE yes-or-no answer of a question (Sacha 09-10/11/2026): « Oui… » then
 * what to fill opens under it, « Non… » settles the question, and, when the
 * caller has one, « Je ne sais pas encore ». The choice is a list of rows
 * (`ChoiceCards variant="list"`), the caller renders what follows it.
 * `inline`: « Oui | Non » as segments at the end of a line, the question
 * being the line itself (Questions sur les sons of a collective's
 * Juridique, proto « juridique-par-son », 03/12/2026); `invalid` outlines it
 * in red after a first try. Used by the Cadrage's dimensions (YesNoAnswer)
 * and the Cadrage juridique (QuestionCard, Questions sur les sons).
 */
export function YesNoChoice({
  name,
  legend,
  labels,
  value,
  onChange,
  disabled,
  inline = false,
  invalid = false,
  describedBy,
}: {
  name: string;
  // Read by screen readers only: the question above says it.
  legend: string;
  labels: { yes: string; no: string; later?: string };
  value: YesNo | null;
  onChange: (value: YesNo) => void;
  disabled?: boolean;
  inline?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  if (inline)
    return (
      <SegmentedControl<YesNo>
        aria-label={legend}
        aria-describedby={describedBy}
        value={value}
        onChange={(next) => next && onChange(next)}
        className={cn(
          "shrink-0",
          invalid && "border-[color:var(--tone-danger-fg)]",
          disabled && "pointer-events-none opacity-60",
        )}
        options={[
          { value: "yes", label: labels.yes },
          { value: "no", label: labels.no },
        ]}
      />
    );
  return (
    <ChoiceCards<YesNo>
      name={name}
      legend={legend}
      hideLegend
      variant="list"
      value={value}
      onChange={onChange}
      disabled={disabled}
      choices={[
        { value: "yes", label: labels.yes },
        { value: "no", label: labels.no },
        ...(labels.later
          ? [{ value: "later" as const, label: labels.later }]
          : []),
      ]}
    />
  );
}
