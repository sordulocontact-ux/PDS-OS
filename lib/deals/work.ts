import "server-only";

import { can, type Access } from "@/lib/auth/access";
import {
  isMyMemoStep,
  memoStep,
  type MemoStep,
  type MemoStepId,
} from "@/lib/deals/memo-step";
import {
  loadMemoCircuits,
  type MemoCircuit,
} from "@/lib/deals/memo-circuit-queries";
import { dealName } from "@/lib/deals/names";
import { loadDeals } from "@/lib/deals/queries";
import type { Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { todayInParis } from "@/lib/insights/dates";

const t = deals.work;

/** A deal's action for the global Travail and the home (BIZ 4). */
export type DealWork = {
  deal: Deal;
  // A decision of the direction, or the assignee's move.
  kind: "validate" | "deal";
  title: string;
  due: string | null;
  overdue: boolean;
  // A step of the deal memo's circuit, and who the memo goes to: the home's
  // deal cards say what happened (« Yanis a répondu »), not only the move.
  memo?: { step: MemoStepId; who: string | null };
};

/** The assignee's move on one of his open deals: a follow-up whose date has
 * come first, then the next action, a follow-up to come, the stage's own
 * move. Nothing while the direction decides the accord de principe. */
function moveOf(
  deal: Deal,
  today: string,
  // false: the memo's circuit gives the stage's move to someone else (the
  // contract to the project's owner): only her own reminder stays.
  withStage = true,
): DealWork | null {
  if (deal.stage === "agreement" && deal.agreementStatus === "pending")
    return null;
  const at = (title: string, due: string | null): DealWork => ({
    deal,
    kind: "deal",
    title,
    due,
    overdue: due !== null && due < today,
  });
  // Its reminder's day come: the action itself when there is one (one date
  // since the UX test of 24/11/2026), else « Relancer ».
  if (deal.followUpOn && deal.followUpOn <= today)
    return at(deal.nextAction ?? t.followUp, deal.followUpOn);
  if (deal.nextAction) return at(deal.nextAction, deal.nextActionOn);
  if (deal.followUpOn) return at(t.followUp, deal.followUpOn);
  return withStage ? at(t.todo[deal.stage] ?? t.followUp, null) : null;
}

/** The stages whose move is a step of the deal memo's circuit. */
const MEMO_STAGES: readonly string[] = [
  "negotiation",
  "agreement",
  "contracting",
];

/** The memo's step as a move (the proto's STEPS wording), named after the
 * counterpart when the deal has one, else after the deal. */
function memoMoveOf(
  deal: Deal,
  step: MemoStep,
  recipient: string | null,
): DealWork | null {
  const m = t.memo;
  // The memo's recipient first, else the deal's counterpart.
  const who = recipient ?? deal.counterpartName;
  const name = dealName(deal);
  const title = {
    recap: step.again ? m.recapAgain(name) : m.recap(name),
    memo: m.validate(name),
    send: who ? m.sendTo(who) : m.send(name),
    reply: who ? m.replyFrom(who) : m.reply(name),
    ctr: m.contract(name),
    // The counterpart answers: nobody of the team has a gesture.
    wait: null,
  }[step.id];
  if (!title) return null;
  return {
    deal,
    kind: step.actor === "direction" ? "validate" : "deal",
    title,
    due: null,
    overdue: false,
    memo: { step: step.id, who },
  };
}

/**
 * What the reader's deals ask of him, computed by code from the deals
 * (never stored): the accords de principe and deal memos to validate for the
 * direction, the deal memo's steps for whoever writes, sends or checks it
 * (the project's owner prepares the contract without being the assignee),
 * one move per other open deal assigned to him for a negotiator.
 */
export async function loadMyDealWork(
  access: Access,
): Promise<{ items: DealWork[]; error: boolean }> {
  // Only the direction, the negotiators and the project managers (who
  // prepare the contracts of their projects) have deals' actions.
  if (
    !can(access, "validate") &&
    !can(access, "negotiate") &&
    !can(access, "pilot_projects")
  )
    return { items: [], error: false };
  const { deals: all, error } = await loadDeals(access);
  return { items: await loadDealWork(access, all, todayInParis()), error };
}

/** The same actions from deals already read (the list's « À traiter » tab):
 * one rule, and one grouped read of the memo circuits, never one per deal. */
export async function loadDealWork(
  access: Access,
  all: Deal[],
  today: string,
): Promise<DealWork[]> {
  const circuits = await loadMemoCircuits(
    all.filter((d) => MEMO_STAGES.includes(d.stage)).map((d) => d.id),
  );
  return dealWorkOf(access, all, today, circuits);
}

export function dealWorkOf(
  access: Access,
  all: Deal[],
  today: string,
  circuits: Map<string, MemoCircuit> = new Map(),
): DealWork[] {
  const reader = {
    personId: access.personId,
    director: can(access, "validate"),
  };
  return all.flatMap((deal): DealWork[] => {
    if (deal.canDecide)
      return [
        {
          deal,
          kind: "validate",
          title: t.decideOf(deal.artistName ?? dealName(deal)),
          due: null,
          overdue: false,
        },
      ];
    // The memo's circuit, when the database read one for this deal.
    const circuit = circuits.get(deal.id);
    const step =
      circuit && MEMO_STAGES.includes(deal.stage)
        ? memoStep(
            {
              stage: deal.stage,
              agreementStatus: deal.agreementStatus,
              negotiatorId: deal.assignee?.id ?? null,
              ownerId: deal.projectOwnerId,
            },
            circuit.memo,
            circuit.sender?.id ?? null,
          )
        : null;
    // Her gesture of the circuit first; else (the counterpart's turn, or
    // another's) her own reminder, never the stage's move the circuit gives
    // to someone else (the contract to the project's owner).
    if (step && circuit && isMyMemoStep(step, reader)) {
      const move = memoMoveOf(deal, step, circuit.memo?.recipientName ?? null);
      if (move) return [move];
    }
    // « À contacter »: the negotiator takes contact and plans his call
    // himself (PDS MIC, Ibé 02/12/2026), the stage's move is his.
    const mine =
      deal.canWrite &&
      access.personId !== null &&
      deal.assignee?.id === access.personId;
    const move = mine ? moveOf(deal, today, step === null) : null;
    return move ? [move] : [];
  });
}
