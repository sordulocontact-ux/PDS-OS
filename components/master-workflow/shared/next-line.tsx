import { IconCheck } from "nucleo-sharp-essential";

import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { masterJourney } from "@/lib/i18n/fr/master-journey";
import {
  actionHref,
  lowerFirst,
  OPEN_STATUSES,
  type JourneyStep,
} from "@/lib/ui/journey";

const fr = { masterJourney };

const t = fr.masterJourney.nextLine;

/**
 * What follows a step just done (audit Master du 04/12/2026, M-B3: the
 * confirmed Source said nothing of the Brief that opened): « Fait. La suite
 * est à vous : remplir le Brief » with « Aller au Brief », or who is awaited
 * next. Nothing once every step is done.
 */
export function NextLine({
  steps,
  after,
}: {
  steps: JourneyStep[];
  after: string;
}) {
  const index = steps.findIndex((s) => s.key === after);
  const next = steps
    .slice(index + 1)
    .find((s) => OPEN_STATUSES.includes(s.status) && s.actor);
  if (!next?.actor) return null;
  const mine = next.actor.viewer;
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-[var(--surface-soft)] px-3 py-2.5 text-body-sm">
      <IconCheck aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 flex-1">
        {mine
          ? t.mine(lowerFirst(next.actor.todo))
          : t.other(next.actor.name, lowerFirst(next.actor.todo))}
      </span>
      {mine && (
        <ViewLink
          href={actionHref(next)}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ButtonRoll>{t.go(next.title)}</ButtonRoll>
        </ViewLink>
      )}
    </p>
  );
}
