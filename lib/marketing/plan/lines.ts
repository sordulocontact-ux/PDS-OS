// What a line of the Marketing page says of an object with a frieze (the
// Stratégie, the Direction créative, the Bilan), from its journey: « À vous
// · … » for the viewer, else who acts and on what, else what it gave.
// Client-safe.

import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { OPEN_STATUSES, type JourneyStep } from "@/lib/ui/journey";

const t = marketingActions;

export type LineState = { text: string; mine: boolean };

export function lineState(
  steps: JourneyStep[],
  done: string,
  idle: string,
): LineState {
  if (steps.length > 0 && steps.every((s) => s.status === "done"))
    return { text: done, mine: false };
  const open = steps.filter((s) => OPEN_STATUSES.includes(s.status));
  const mine = open.find((s) => s.actor?.viewer);
  if (mine?.actor) return { text: t.states.mine(mine.actor.todo), mine: true };
  const first = open.find((s) => s.actor) ?? open[0];
  if (first?.actor)
    return { text: t.states.someone(first.actor.name, first.title), mine: false };
  return { text: idle, mine: false };
}
