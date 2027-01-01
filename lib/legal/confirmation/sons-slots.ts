// What the Confirmation still asks before « Confirmer le dossier »
// (lib/legal/confirmation/sons.ts): the cards to choose and what each one
// lacks. Pure and client-safe: the page and the server action read it alike.

import { isOnlyPaid } from "@/lib/legal/contracts/no-deal";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import type {
  SlotChoice,
  SonDecisionCard,
} from "@/lib/legal/confirmation/sons";

const fr = { legalCollective, legalContracts };
const t = fr.legalCollective.confirmation;

/** The people whose agreement is chosen here, once each (a guest of two
 * sons is one decision). */
export const slotsOf = (cards: SonDecisionCard[]) => [
  ...new Map(
    cards.flatMap((card) =>
      card.lines
        .filter((line) => line.state.kind === "choose")
        .map((line) => [line.personKey, line.name] as const),
    ),
  ),
];

/** The card where each person's agreement is chosen: the first son they are
 * on. Their other sons only repeat it. */
export function firstCards(
  cards: SonDecisionCard[],
): Map<string, SonDecisionCard> {
  const first = new Map<string, SonDecisionCard>();
  for (const card of cards)
    for (const line of card.lines)
      if (line.state.kind === "choose" && !first.has(line.personKey))
        first.set(line.personKey, card);
  return first;
}

/** What is missing at « Confirmer le dossier », by person key: a slot not
 * chosen, « Pas d'accord nécessaire » without why, a main artist still to
 * add to the Réseau. */
export function slotErrors(
  cards: SonDecisionCard[],
  choices: Record<string, SlotChoice | undefined>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const card of cards)
    for (const line of card.lines)
      if (line.state.kind === "network")
        errors[line.personKey] = t.network(line.name);
  for (const [key, name] of slotsOf(cards)) {
    const choice = choices[key];
    if (!choice) errors[key] = t.choose(name);
    else if (choice.decision === "not_needed" && !choice.reason.trim())
      errors[key] = t.why(name);
    // A payment alone assigns no right (JUR-12, checked again in SQL).
    else if (choice.decision === "not_needed" && isOnlyPaid(choice.reason))
      errors[key] = fr.legalContracts.agreements.plan.onlyPaid;
  }
  return errors;
}
