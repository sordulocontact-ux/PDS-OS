import { masterJourney } from "@/lib/i18n/fr/master-journey";
import type { RoundStepView } from "@/lib/master-workflow/round-step";

const fr = { masterJourney };

const t = fr.masterJourney.todo;

/**
 * Who the round waits for besides the owner, and for what: the engineer's
 * taking charge or next version, else the validator's decision. The journey
 * keeps one actor per step (the viewer's gesture first), so when the owner
 * has gestures at the head of the step (RoundStepPage's todos), this line
 * comes under them (audit Master du 04/12/2026, M-B1: « En attente de
 * Karim : déposer le Mix V1 »). Null: nobody else, or the package is not
 * live (its renewal is the owner's gesture).
 */
export function roundAwaited(
  round: RoundStepView,
  engineer: string,
): { who: string; todo: string } | null {
  const { link, inHouse, stage } = round;
  if (!link && !inHouse?.assignedAt) return null;
  if (link && (link.revokedAt || link.daysLeft < 0)) return null;
  if (link && !inHouse && !link.acknowledgedAt)
    return engineer ? { who: engineer, todo: t.takeCharge } : null;
  const label = fr.masterJourney.versionLabel[stage];
  const several = round.versions.titles.length > 1;
  for (const title of round.versions.titles) {
    const [last] = title.versions;
    if (last?.decision === "approved" && !round.extras[last.id]?.reopenedAt)
      continue;
    // Not in any package yet (no source, no Mix final): nobody's to deposit.
    if (
      !last &&
      round.view.titles.some((x) => x.id === title.masterId && !x.source)
    )
      continue;
    const name = several ? title.title : null;
    const reopened = Boolean(last && round.extras[last.id]?.reopenedAt);
    if (!last || last.decision === "changes_requested" || reopened)
      return engineer
        ? {
            who: engineer,
            todo: t.deposit(label, (last?.number ?? 0) + 1, name),
          }
        : null;
    if (!round.versions.canDecide && round.validator)
      return {
        who: round.validator,
        todo: t.validate(label, last.number, name),
      };
  }
  return null;
}
