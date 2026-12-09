import { JourneyStepsFrieze } from "@/components/shell/journey/journey-steps-frieze";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type { JourneyStep } from "@/lib/ui/journey";

const t = marketingActions;

/** The frieze of an object's points read from its journey: done, open
 * (current), or to come; the viewer's own in the selection colour (`mine`);
 * each a link to its view. The Marketing's words on the common frieze of a
 * journey (JourneyStepsFrieze). */
export function JourneyFrieze({
  steps,
  open,
  label = t.frieze.label,
  dates = {},
}: {
  steps: JourneyStep[];
  open: string;
  label?: string;
  // The day each point was reached, when known.
  dates?: Record<string, string | null>;
}) {
  return (
    <JourneyStepsFrieze
      steps={steps}
      open={open}
      label={label}
      doneLabel={t.frieze.done}
      dates={dates}
    />
  );
}
