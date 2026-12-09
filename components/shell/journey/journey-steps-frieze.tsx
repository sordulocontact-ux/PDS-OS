import { StepFrieze, type FriezeStep } from "@/components/ui/step-frieze";
import { journey } from "@/lib/i18n/fr/journey";
import { formatShortDay } from "@/lib/utils/day";
import { OPEN_STATUSES, type JourneyStep } from "@/lib/ui/journey";

const fr = { journey };

/** A journey's step as a point of the frieze: done, open (current) or to
 * come; the viewer's own, still open, named in the selection colour. */
export function friezePointOf(
  step: JourneyStep,
  date?: string | null,
): FriezeStep {
  const open = OPEN_STATUSES.includes(step.status);
  return {
    key: step.key,
    label: step.title,
    state: step.status === "done" ? "done" : open ? "current" : "todo",
    date:
      step.status === "done" && date
        ? formatShortDay(date, { bare: true })
        : null,
    href: step.href,
    mine: Boolean(step.actor?.viewer) && open,
  };
}

/**
 * A module's steps as the frieze at the top of its pages (docs/VISION-UX.md
 * § 4, Sacha 03-04/12/2026: « étends la frise partout »), one point per
 * step, each a link to its page, `open` ringed. The common reading of a
 * journey as a frieze: the Master, the Distribution and the Marketing's
 * objects (JourneyFrieze) go through it.
 */
export function JourneyStepsFrieze({
  steps,
  open,
  label = fr.journey.frieze.label,
  doneLabel = fr.journey.frieze.done,
  dates = {},
  compact = false,
}: {
  steps: JourneyStep[];
  open: string;
  label?: string;
  doneLabel?: string;
  // The day each step was reached, when known.
  dates?: Record<string, string | null>;
  // On a phone, only the open point named (StepFrieze `compact`).
  compact?: boolean;
}) {
  return (
    <StepFrieze
      label={label}
      doneLabel={doneLabel}
      steps={steps.map((s) => friezePointOf(s, dates[s.key]))}
      open={open}
      compact={compact}
    />
  );
}
