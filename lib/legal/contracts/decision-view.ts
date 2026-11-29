// What « Contrats des intervenants » says of each person (PDS MIC 3, 08):
// their fiche and their decision as two states, what blocks next in a word,
// who is still to decide. Client-safe, pure.

import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { agreementNatureLabel } from "@/lib/legal/agreement-nature";
import type {
  AgreementFiche,
  AgreementRow,
} from "@/lib/legal/contracts/mapping";
import { isAwaitingAgreement } from "@/lib/legal/title-contracts-rules";
import { agreementTone, type Tone } from "@/lib/ui/state-tones";

const fr = { legalContracts };

const FICHE_TONE: Record<AgreementFiche, Tone> = {
  none: "neutral",
  link_generated: "info",
  sent: "info",
  action_required: "warning",
  complete: "success",
  expired: "danger",
};

/** The fiche's pill, apart from the decision. */
export const ficheBadgeOf = (fiche: AgreementFiche) => ({
  tone: FICHE_TONE[fiche],
  label: fr.legalContracts.agreements.fiche[fiche],
});

/** The people the launch of the plan waits for (launchLegalPlan refuses
 * while one is left): a contact without a contract nor a decision. Said
 * before the click, with their names (audit du 29/11/2026). */
export const undecidedAgreements = (rows: readonly AgreementRow[]) =>
  rows.filter((r) => r.contactId && !r.contract && r.state === "unmapped");

/** « A », « A et B », « A, B et C ». */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

/** Still to decide: nobody said, or « À confirmer ». A person credited only
 * on abandoned titles, or whose contract exists, has nothing to decide. */
export const isToDecide = (row: AgreementRow) =>
  !row.contract &&
  !row.onlyAbandoned &&
  (row.decision.kind === "undecided" || row.decision.kind === "to_confirm");

/** The decision, in words or as a pill when it is still open. */
export function decisionOf(
  row: AgreementRow,
): { text: string } | { tone: Tone; label: string } {
  const t = fr.legalContracts.agreements;
  switch (row.decision.kind) {
    case "undecided":
      return { tone: "action", label: t.decisions.undecided };
    case "to_confirm":
      return { tone: "warning", label: t.decisions.choices.to_confirm };
    case "not_needed":
      return { text: t.plan.noDeal };
    case "agreement":
      return { text: agreementNatureLabel(row.decision.nature) };
  }
}

/** What blocks next: the contract's state once it exists, else one word
 * when an agreement waits for something (never a sentence). */
export function nextOf(
  row: AgreementRow,
): { tone: Tone; label: string } | string | null {
  const t = fr.legalContracts.agreements;
  if (row.contract)
    return { tone: agreementTone[row.state], label: t.states[row.state] };
  if (row.decision.kind !== "agreement") return null;
  if (isAwaitingAgreement(row)) return t.awaiting;
  if (row.fiche !== "complete") return t.decisions.blockers.fiche;
  if (!row.template) return t.decisions.blockers.template;
  return null;
}
