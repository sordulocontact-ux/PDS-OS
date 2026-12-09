// Where a deal's memo stands in its circuit, and whose gesture it is (proto
// docs/protos/deals-parcours.html v5, STEPS recap → memo → send → wait →
// reply → ctr; 20261202150101). Computed by code from what the database
// holds, never stored (rule 6). Client-safe: the page of the deal and the
// view « À traiter » read it.

import type { DealMemo, MemoReplyKind } from "@/lib/deals/memos";
import type { AgreementStatus, DealStage } from "@/lib/deals/types";

/** The proto's steps of the memo's circuit:
 *  - `recap`  the negotiator writes the memo (again after a request for changes);
 *  - `memo`   the direction validates it;
 *  - `send`   its negotiator sends it to the counterpart (PDS MIC, Ibé
 *             02/12/2026: « transmission des accords »), else its sender;
 *  - `wait`   the counterpart answers (nobody of the team);
 *  - `reply`  an answer came by e-mail: the negotiator checks PO's reading;
 *  - `ctr`    the contract is prepared: by the project's owner, else the
 *             negotiator (20261204100101). */
export type MemoStepId = "recap" | "memo" | "send" | "wait" | "reply" | "ctr";

/** Who acts: a member (`actorId`: the negotiator, the memo's sender when
 * the deal has no negotiator, the project's owner), the direction (any of
 * it), or the counterpart (outside the team, `actorId` null). */
export type MemoStepActor =
  "negotiator" | "sender" | "owner" | "direction" | "counterpart";

export type MemoStep = {
  id: MemoStepId;
  actor: MemoStepActor;
  // The member whose gesture it is; null for the direction or the counterpart.
  actorId: string | null;
  // `recap` after a request for changes (the direction's or the
  // counterpart's) or once the memo was reopened (« Modifier »): « Rédiger
  // la nouvelle version du deal memo ».
  again: boolean;
};

/** What the step reads of the deal's latest memo. */
export type MemoState = {
  source: DealMemo["source"];
  status: DealMemo["status"];
  submitted: boolean;
  // The direction asked for changes on it.
  changesAsked: boolean;
  // Reopened to be modified (« Modifier », 20261202170101): out of the
  // circuit, its next version goes to the direction.
  reopened: boolean;
  sent: boolean;
  replyKind: MemoReplyKind | null;
  // An answer came by e-mail, not yet confirmed by a person.
  mailReceived: boolean;
};

export type MemoStepDeal = {
  stage: DealStage;
  agreementStatus: AgreementStatus | null;
  // The deal's negotiator (its assignee).
  negotiatorId: string | null;
  // The owner of the deal's project, if it has one (Deal.projectOwnerId).
  ownerId: string | null;
};

/** The state of a memo as the page loads it (loadDealMemos). */
export function memoStateOf(memo: DealMemo): MemoState {
  return {
    source: memo.source,
    status: memo.status,
    submitted: memo.submitted !== null,
    changesAsked: memo.changes !== null,
    reopened: memo.reopened !== null,
    sent: memo.sent !== null,
    replyKind: memo.reply?.kind ?? null,
    mailReceived: memo.replyMails.length > 0,
  };
}

const step = (
  id: MemoStepId,
  actor: MemoStepActor,
  actorId: string | null,
  again = false,
): MemoStep => ({ id, actor, actorId, again });

/**
 * The step of the deal's memo now and whose gesture it is. `memo`: the
 * deal's latest memo (null: none yet); `senderId`: who sends it (its
 * negotiator, else the owner of the deal's project: read_deal_memo_circuits).
 * Null outside the memo's circuit (before the negotiation, signed,
 * abandoned): the objective and the call have their own steps.
 */
export function memoStep(
  deal: MemoStepDeal,
  memo: MemoState | null,
  senderId: string | null,
): MemoStep | null {
  const negotiator = (id: MemoStepId, again = false) =>
    deal.negotiatorId
      ? step(id, "negotiator", deal.negotiatorId, again)
      : step(id, "direction", null, again);
  switch (deal.stage) {
    case "negotiation": {
      if (
        memo?.status === "draft" &&
        memo.submitted &&
        !memo.changesAsked &&
        !memo.reopened
      )
        return step("memo", "direction", null);
      return negotiator(
        "recap",
        memo !== null &&
          (memo.changesAsked ||
            memo.reopened ||
            memo.replyKind === "changes_requested"),
      );
    }
    case "agreement": {
      // An accord to validate (a memo received shown to the direction, or
      // an accord proposed by « Changer d'étape »).
      if (deal.agreementStatus !== "validated" || memo?.status !== "validated")
        return step("memo", "direction", null);
      if (!memo.sent)
        return deal.negotiatorId
          ? step("send", "negotiator", deal.negotiatorId)
          : step("send", "sender", senderId);
      // A memo received sent back moves to the contract by itself.
      if (memo.source !== "pds" || memo.replyKind !== null) return null;
      if (memo.mailReceived) return negotiator("reply");
      return step("wait", "counterpart", null);
    }
    case "contracting":
      return deal.ownerId
        ? step("ctr", "owner", deal.ownerId)
        : negotiator("ctr");
    default:
      return null;
  }
}

/** Whether the step is the reader's gesture (« À vous »). */
export function isMyMemoStep(
  s: MemoStep | null,
  reader: { personId: string | null; director: boolean },
): boolean {
  if (!s) return false;
  if (s.actor === "direction") return reader.director;
  return s.actorId !== null && s.actorId === reader.personId;
}
