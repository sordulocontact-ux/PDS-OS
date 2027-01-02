// A collective's title read in five steps, in the path's order (Ibé
// 09/12/2026, D9: « l'élément central, c'est la vue avec tous les titres
// alignés et où ça en est sur chaque point »; Sacha 11/12/2026):
// Négociation → Contrat → Son → Déclaration → Distribution. Each step is
// read from what its module already computes (the deal, the contract, the
// Master, the Juridique's points, the deposit), never stored (rule 6); a
// step waiting past its date limit (the PDS MIC's S-3 and S-1, lib/projects/
// deal-schedule.ts) is late. Pure and client-safe.

import { NEGOTIATION_CALL_STAGES } from "@/lib/deals/types";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import type { AgreementState } from "@/lib/legal/contracts/state";
import type { LegalPoint } from "@/lib/legal/points";
import type { DealSchedule } from "@/lib/projects/deal-schedule";
import type {
  RecapAccord,
  RecapContract,
  RecapFiche,
} from "@/lib/projects/recap-rules";
import {
  titleMixFact,
  type TitleMasterState,
} from "@/lib/projects/title-board-rules";
import { workflowStatusTone, type Tone } from "@/lib/ui/state-tones";
import { formatShortDay } from "@/lib/utils/day";

const fr = { legalCollective, projectTitles };

/** A step's date limit, and whether it is passed. */
export type StepDue = { day: string; late: boolean };

/** A step's state as a dot and its word, to its page. */
export type TitleStepLink = { href: string; label: string; tone: Tone };

/** What the steps read besides the recap (loadTitleSteps): the PDS MIC's
 * deadlines, each title's studio session to come, its Déclaration. */
export type TitleSteps = {
  schedule: DealSchedule | null;
  // A session to come on the title (planned or under way), by title id:
  // its day, null while it has none. Absent: no session to come.
  sessions: Record<string, string | null>;
  // By title id; null: the reader does not read the Juridique, or the
  // project has none (no column).
  declaration: Record<string, TitleStepLink> | null;
};

export const NO_TITLE_STEPS: TitleSteps = {
  schedule: null,
  sessions: {},
  declaration: null,
};

/** Before the accord: the negotiation runs, or its accord waits for the
 * direction (as DealScheduleLine counts it). */
const beforeAccord = (accord: Pick<RecapAccord, "stage" | "agreementStatus">) =>
  accord.stage !== null &&
  ((NEGOTIATION_CALL_STAGES as readonly string[]).includes(accord.stage) ||
    (accord.stage === "agreement" && accord.agreementStatus !== "validated"));

/** Négociation's date limit while before the accord: the deal's own, else
 * the project's (S-3). */
export function negotiationDue(
  accord: Pick<RecapAccord, "stage" | "agreementStatus" | "dueOn">,
  schedule: DealSchedule | null,
  today: string,
): StepDue | null {
  if (!beforeAccord(accord)) return null;
  const day = accord.dueOn ?? schedule?.dealsDueOn ?? null;
  return day ? { day, late: day < today } : null;
}

/**
 * « Relancer <négociateur> » on a row (Ibé 02/12/2026: « Alizée peut suivre
 * et relancer même depuis l'application »): its Négociation is late (before
 * the accord, its date passed) and someone negotiates it. The database
 * decides again (nudge_deal_negotiator: rights, once a day).
 */
export function negotiationNudge(
  accord: RecapAccord | null,
  schedule: DealSchedule | null,
  today: string,
): { dealId: string; name: string } | null {
  if (!accord?.dealId || !accord.negotiator) return null;
  if (!negotiationDue(accord, schedule, today)?.late) return null;
  return {
    dealId: accord.dealId,
    name: accord.negotiator.split(" ")[0] || accord.negotiator,
  };
}

// A contract still to come: to write, to validate, to send, to sign.
const AWAITED: readonly AgreementState[] = [
  "unmapped",
  "needs_info",
  "ready_to_generate",
  "draft",
  "review_required",
  "ready_for_signature",
  "signature_pending",
];

/** Contrat's date limit (S-1) while the contract is still to come. */
export function contractDue(
  contract: RecapContract,
  schedule: DealSchedule | null,
  today: string,
): StepDue | null {
  if (!schedule) return null;
  const awaited =
    contract.kind === "waiting_agreement" ||
    (contract.kind === "agreement" && AWAITED.includes(contract.state));
  if (!awaited) return null;
  const day = schedule.contractsDueOn;
  return { day, late: day < today };
}

/**
 * « Relancer » on a row (Ibé 09/12/2026): its Contrat is late and the
 * person has something to do — sign the contract sent to them (its copy
 * not back yet) or fill their fiche. A late negotiation nudges its
 * negotiator instead (negotiationNudge).
 */
export function nudgeable(input: {
  contract: RecapContract | null;
  fiche: RecapFiche | null;
  due: StepDue | null;
}): boolean {
  if (!input.due?.late || !input.contract) return false;
  const { contract } = input;
  const toSign =
    contract.kind === "agreement" &&
    contract.state === "signature_pending" &&
    contract.back === null;
  return toSign || input.fiche?.state === "waiting";
}

/**
 * Son, in Ibé's words (« reçu, à enregistrer en session studio, sans
 * fichier »): before its source, a session to come says its day, else « Son
 * attendu » (a master, no source), else « Sans fichier »; then the Master's
 * own words (titleMixFact). `session`: undefined, no session to come.
 */
export function soundStep(
  state: TitleMasterState,
  session: string | null | undefined,
): { label: string; tone: Tone } {
  const t = fr.projectTitles.board.steps;
  const before =
    state.kind === "none" ||
    (state.kind === "todo" && !state.sourced && !state.audio);
  if (before && session !== undefined)
    return {
      label: session
        ? t.sessionOn(formatShortDay(session, { bare: true }))
        : t.sessionToDate,
      tone: workflowStatusTone.in_progress,
    };
  const fact = titleMixFact(state);
  if (!fact) return { label: t.noFile, tone: workflowStatusTone.not_started };
  return { label: fact.label, tone: workflowStatusTone[fact.status] };
}

/**
 * Déclaration, the Juridique's Répartition then SACEM of the title (its
 * frieze's points, lib/legal/points.ts): the first not done, by its name
 * while open, « À venir » while locked; both done, « Fait ». None: null.
 */
export function declarationStep(
  points: ReadonlyArray<Pick<LegalPoint, "key" | "state" | "href">>,
): TitleStepLink | null {
  const t = fr.projectTitles.board.steps;
  const own = points.filter((p) => p.key === "split" || p.key === "sacem");
  if (own.length === 0) return null;
  const open = own.find((p) => p.state !== "done");
  if (!open)
    return {
      href: own[own.length - 1].href,
      label: t.declarationDone,
      tone: workflowStatusTone.done,
    };
  if (open.state === "todo")
    return {
      href: open.href,
      label: t.declarationLater,
      tone: workflowStatusTone.not_started,
    };
  return {
    href: open.href,
    label: fr.legalCollective.frieze.points[open.key],
    tone: workflowStatusTone.in_progress,
  };
}
