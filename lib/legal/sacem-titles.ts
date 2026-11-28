// The SACEM of each title (retours d'Ibé « PDS MIC 3 », 04 et 05): « Une
// déclaration SACEM est-elle à prévoir pour ce titre ? » Oui / Non / À
// confirmer; if yes, who declares it (PDS or a third party) and whether it is
// still to do or already done. A title follows the project's rule (« Dépôt
// SACEM géré hors PDS ») until it has its own exception; a declaration the
// SACEM registered is done whoever said what. Mirrors legal_title_sacem
// (20261128190301). PDS's editorial role is apart: the title's publishers.
// Client-safe, pure.

import type { DeclarationStatus } from "@/lib/catalog/master/rules";
import type { AgreementNature } from "@/lib/legal/agreement-nature";

export const SACEM_DECLARATIONS = ["yes", "no", "to_confirm"] as const;
export type SacemDeclaration = (typeof SACEM_DECLARATIONS)[number];
export const SACEM_HANDLERS = ["pds", "third_party"] as const;
export type SacemHandler = (typeof SACEM_HANDLERS)[number];
export const SACEM_STATES = ["to_do", "done"] as const;
export type SacemState = (typeof SACEM_STATES)[number];

/** The project's common choices, said once (legal_project_rules). */
export type ProjectRules = {
  // « Dépôt SACEM géré hors PDS »: null while not said.
  sacemManagedOutside: boolean | null;
  // The nature proposed by default for a guest artist, a beatmaker.
  artistNature: AgreementNature | null;
  beatmakerNature: AgreementNature | null;
};

export const NO_RULES: ProjectRules = {
  sacemManagedOutside: null,
  artistNature: null,
  beatmakerNature: null,
};

/** A title's own choice, when it departs from the rule (legal_sacem_titles). */
export type SacemException = {
  masterId: string;
  declaration: SacemDeclaration;
  handledBy: SacemHandler | null;
  thirdParty: string | null;
  state: SacemState | null;
};

/** What the plan does for the title's SACEM (ticket 05, critères de recette):
 * a declaration task only when PDS has it to do; a third party = a follow-up;
 * already done = its proof to consult; unknown = a decision to make. */
export type SacemPlanMode = "task" | "follow" | "proof" | "clarify" | "none";

export type TitleSacem = {
  declaration: SacemDeclaration;
  handledBy: SacemHandler | null;
  thirdParty: string | null;
  state: SacemState | null;
  // From the project's rule (no exception of its own).
  inherited: boolean;
  // The title's declaration in the Catalogue, when there is one.
  filed: {
    status: DeclarationStatus;
    reference: string | null;
    proofFileId: string | null;
    thirdParty: string | null;
  } | null;
  plan: SacemPlanMode;
};

export const isSacemDeclaration = (v: unknown): v is SacemDeclaration =>
  typeof v === "string" &&
  (SACEM_DECLARATIONS as readonly string[]).includes(v);
export const isSacemHandler = (v: unknown): v is SacemHandler =>
  typeof v === "string" && (SACEM_HANDLERS as readonly string[]).includes(v);
export const isSacemState = (v: unknown): v is SacemState =>
  typeof v === "string" && (SACEM_STATES as readonly string[]).includes(v);

/** What the project's rule gives a title without exception. */
export function ruleSacem(
  rules: ProjectRules,
): Pick<TitleSacem, "declaration" | "handledBy" | "state"> {
  if (rules.sacemManagedOutside === null)
    return { declaration: "to_confirm", handledBy: null, state: null };
  return {
    declaration: "yes",
    handledBy: rules.sacemManagedOutside ? "third_party" : "pds",
    state: "to_do",
  };
}

function planOf(
  s: Pick<TitleSacem, "declaration" | "handledBy" | "state">,
): SacemPlanMode {
  if (s.declaration === "to_confirm") return "clarify";
  if (s.declaration === "no") return "none";
  if (s.state === "done") return "proof";
  return s.handledBy === "third_party" ? "follow" : "task";
}

/** The title's SACEM as it applies (legal_title_sacem). */
export function titleSacem(
  rules: ProjectRules,
  exception: SacemException | null,
  filed: TitleSacem["filed"],
): TitleSacem {
  const own = exception
    ? {
        declaration: exception.declaration,
        handledBy: exception.handledBy,
        state: exception.state,
      }
    : ruleSacem(rules);
  const registered = filed?.status === "confirmed";
  const applied = registered
    ? {
        declaration: "yes" as const,
        handledBy:
          own.handledBy ??
          (filed.thirdParty ? "third_party" : ("pds" as const)),
        state: "done" as const,
      }
    : own;
  return {
    ...applied,
    thirdParty:
      applied.handledBy === "third_party"
        ? (exception?.thirdParty ?? filed?.thirdParty ?? null)
        : null,
    inherited: exception === null,
    filed,
    plan: planOf(applied),
  };
}

/** The title still needs someone to say whether it is declared. */
export const sacemToDecide = (s: TitleSacem) => s.declaration === "to_confirm";

/** Something remains to follow (a declaration to do, by PDS or a third
 * party). */
export const sacemToFollow = (s: TitleSacem) =>
  s.declaration === "yes" && s.state === "to_do";

/** The word for the title's SACEM (« À faire par PDS », « Gérée par un
 * tiers »…): its key in the labels and tones. */
export type SacemKey = "to_confirm" | "no" | "pds" | "third_party" | "done";
export function sacemKey(s: TitleSacem): SacemKey {
  if (s.declaration !== "yes") return s.declaration;
  if (s.state === "done") return "done";
  return s.handledBy === "third_party" ? "third_party" : "pds";
}
