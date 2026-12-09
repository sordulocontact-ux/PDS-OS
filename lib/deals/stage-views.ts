// A deal's page shows one stage at a time (Sacha 01/12/2026: « quand on
// clique sur une étape, on change le contenu de la page »; proto
// docs/protos/deals-parcours.html, STAGE_VIEW). The stage opened is in the
// address (?etape=…), never a hidden state, so that a link or « back » brings
// the same view; without it, the stage in progress. Client-safe.

import { routes } from "@/lib/auth/redirects";
import {
  MOVABLE_DEAL_STAGES,
  type Deal,
  type MovableDealStage,
} from "@/lib/deals/types";

export const STAGE_PARAM = "etape";

/** The stages as the address reads them (French, readable). */
export const STAGE_SLUGS: Record<MovableDealStage, string> = {
  to_contact: "a-contacter",
  call_planned: "call-prevu",
  negotiation: "negociation",
  agreement: "accord",
  contracting: "contrat",
  signed: "signe",
};

/** Where a viewed stage stands against the deal's own. */
export type StageTime = "past" | "current" | "future";

/** The stage in progress (a signed deal: « Signé »); null when abandoned. */
export function currentStageOf(deal: Deal): MovableDealStage | null {
  return deal.stage === "abandoned" ? null : deal.stage;
}

/** The stage named by the address, if it is one. */
export function stageOfParam(value: unknown): MovableDealStage | null {
  const slug = Array.isArray(value) ? value[0] : value;
  if (typeof slug !== "string") return null;
  return (
    MOVABLE_DEAL_STAGES.find((stage) => STAGE_SLUGS[stage] === slug) ?? null
  );
}

/** The stage the page shows: the one named, else the one in progress.
 * Null for an abandoned deal, read whole (as before the views). */
export function viewedStageOf(
  deal: Deal,
  param: unknown,
): MovableDealStage | null {
  const current = currentStageOf(deal);
  if (!current) return null;
  return stageOfParam(param) ?? current;
}

export function stageTimeOf(deal: Deal, stage: MovableDealStage): StageTime {
  const current = currentStageOf(deal);
  if (!current) return "past";
  const at = MOVABLE_DEAL_STAGES.indexOf(current);
  const i = MOVABLE_DEAL_STAGES.indexOf(stage);
  return i < at ? "past" : i === at ? "current" : "future";
}

/** The address of a stage's view: the stage in progress is the page itself,
 * with no parameter, so that the page follows the deal once it moves on. */
export function dealStageHref(deal: Deal, stage: MovableDealStage): string {
  const base = routes.deal(deal.id);
  return stage === currentStageOf(deal)
    ? base
    : `${base}?${STAGE_PARAM}=${STAGE_SLUGS[stage]}`;
}

/** What a deal's page may show, one section each. */
export type DealWork =
  | "prep"
  | "contacts"
  | "objective"
  | "calls"
  // The call still to record (or being processed) once the deal moved on
  // to the negotiation by itself, its start passed (DealCallsSection).
  | "hold"
  | "terms"
  | "memo"
  | "loop"
  | "contract";

// Each stage's view shows only what serves it (Sacha 01/12/2026, proto
// « Parcours d'un deal » v5, STAGE_VIEW): first what is useful to negotiate
// (the facts, the objective), then the call and the objective read beside
// it, the negotiation (the terms and PO's proposals, each against the
// objective: no second copy of it), the accord (the deal memo, its sending
// and its answer; the loop of a memo received), the contract with the memo
// it comes from; signed, what was signed. « Informations » beside the title
// shows the contacts and the calls from every other view.
export const VIEW_WORKS: Record<MovableDealStage, DealWork[]> = {
  to_contact: ["prep", "objective"],
  call_planned: ["calls", "objective"],
  // The memo PDS wrote, once there is one (sent to the direction, or
  // reopened to be changed): still in sight under the terms (Sacha
  // 02/12/2026: « je ne vois plus le deal memo »).
  negotiation: ["hold", "terms", "memo"],
  agreement: ["memo", "loop"],
  contracting: ["contract", "memo"],
  signed: ["contract", "memo"],
};

// An abandoned deal: the whole deal to read, as before the views.
const CLOSED_WORKS: DealWork[] = [
  "objective",
  "contract",
  "memo",
  "terms",
  "contacts",
  "calls",
];

/** The sections of a view (null: an abandoned deal, read whole). */
export const worksOfView = (view: MovableDealStage | null): DealWork[] =>
  view ? VIEW_WORKS[view] : CLOSED_WORKS;

/** The call first, the objective right under it (Glen reads it during the
 * call), then the rest of the view. */
export function callFirst(works: DealWork[]): DealWork[] {
  const isCall = (w: DealWork) => w === "hold" || w === "calls";
  return [
    ...works.filter(isCall),
    ...works.filter((w) => w === "objective"),
    ...works.filter((w) => !isCall(w) && w !== "objective"),
  ];
}
