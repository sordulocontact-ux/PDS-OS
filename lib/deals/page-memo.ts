import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { loadMemoCircuit } from "@/lib/deals/memo-circuit-queries";
import {
  loadMemoMailDraft,
  type MemoMailDraft,
} from "@/lib/deals/memo-mail-draft";
import { memoReplyTo } from "@/lib/deals/memo-mail-queries";
import { loadDealMemos } from "@/lib/deals/memo-queries";
import {
  isMyMemoStep,
  memoStateOf,
  memoStep,
  type MemoStep,
  type MemoStepId,
} from "@/lib/deals/memo-step";
import type { DealMemo } from "@/lib/deals/memos";
import { dealName } from "@/lib/deals/names";
import { memoSaids, type MemoSaids } from "@/lib/deals/page-memo-results";
import type { Deal } from "@/lib/deals/types";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

// The deal memo written by PDS on a deal's page (proto
// docs/protos/deals-parcours.html v5, STEPS recap → memo → send → wait →
// reply → ctr): what « Maintenant » and the section « Deal memo » read, its
// step computed by code (memoStep), never stored. A memo received from a
// label or a brand keeps its own circuit (DealMemoNow): null then.

export type MemoPage = {
  step: MemoStep | null;
  // The step is the reader's gesture.
  mine: boolean;
  director: boolean;
  // The latest memo, and the earlier versions.
  memo: DealMemo | null;
  older: DealMemo[];
  // The number the next memo sent to the direction takes.
  nextNumber: number;
  dealName: string;
  // Who acts on the memo, by name.
  negotiator: string | null;
  sender: string | null;
  // The owner of the deal's project: she prepares the contract (`ctr`).
  owner: string | null;
  // The counterpart's contact it goes or went to.
  counterpart: string | null;
  // The negotiator in copy of the mail (he does not send it himself).
  inCopy: string | null;
  canSend: boolean;
  canNoteReply: boolean;
  // « ⋯ › Modifier » (reopen_deal_memo, 20261202170101): the reader writes
  // the deal and the latest memo, written by PDS, is to validate, to send,
  // sent and waiting, or answered by e-mail (not yet noted).
  canReopen: boolean;
  // The mail to the counterpart, for whoever sends it now (« Maintenant »)
  // or the direction (« ⋯ › Envoyer »).
  mail: MemoMailDraft | null;
  // « ⋯ › Envoyer » (Sacha 02/12/2026): the direction sends the validated
  // memo from its card, in a modal; « Maintenant » stays its sender's.
  canSendFromMenu: boolean;
  // An address written in the mail may be kept in the Réseau.
  canKeepRecipient: boolean;
  // « Voir le PDF » of the latest memo, opened in the browser.
  pdf: { href: string; name: string } | null;
  // What each gesture says after it, where it was made.
  said: MemoSaids;
};

// The steps a memo written by PDS may be reopened from (the database's
// rule, reopen_deal_memo).
const REOPENABLE: MemoStepId[] = ["memo", "send", "wait", "reply"];

/** Whether a deal's memo is written by PDS (its circuit, the proto's) or
 * received from a label or a brand (DealMemoNow). */
const writtenByPds = (deal: Deal, latest: DealMemo | null) =>
  latest ? latest.source === "pds" : deal.counterpartName === null;

/** The memo of the deal written by PDS and its step; null when its memo is
 * received (or awaited) from a label or a brand. */
export async function loadMemoPage(
  access: Access,
  deal: Deal,
): Promise<MemoPage | null> {
  const [memos, circuit] = await Promise.all([
    loadDealMemos(deal.id, deal.kind, true),
    loadMemoCircuit(deal.id),
  ]);
  const [latest = null, ...older] = memos;
  if (!writtenByPds(deal, latest)) return null;
  const director = can(access, "validate");
  let step = memoStep(
    {
      stage: deal.stage,
      agreementStatus: deal.agreementStatus,
      negotiatorId: deal.assignee?.id ?? null,
      ownerId: deal.projectOwnerId,
    },
    latest && memoStateOf(latest),
    circuit.sender?.id ?? null,
  );
  // An accord to decide without a memo sent to the direction (« Changer
  // d'étape »): the direction decides it as before (DealNow).
  if (
    step?.id === "memo" &&
    !(latest?.status === "draft" && latest.submitted && !latest.changes)
  )
    step = null;
  const reader = { personId: access.personId, director };
  // Nobody named to send it (no project owner, no negotiator): whoever may.
  const mine =
    isMyMemoStep(step, reader) ||
    (step?.actor === "sender" && step.actorId === null && circuit.canSend);
  const negotiator = deal.assignee;
  const sendsHimself =
    negotiator !== null && circuit.sender?.id === negotiator.id;
  const canSendFromMenu =
    step?.id === "send" && !mine && director && circuit.canSend;
  const mail =
    step?.id === "send" && (mine || canSendFromMenu) && latest
      ? await loadMemoMailDraft(deal, latest, circuit)
      : null;
  // Before it leaves, who it will go to (the others' waiting line).
  const to =
    step?.id === "send" && !mail
      ? await memoReplyTo(null, {
          id: deal.id,
          counterpartId: deal.counterpartId,
          artistId: deal.artistId,
        })
      : null;
  const name = dealName(deal);
  const counterpart =
    mail?.to?.name ??
    mail?.contact ??
    to?.name ??
    latest?.recipientName ??
    deal.counterpartName ??
    null;
  return {
    step,
    mine,
    director,
    memo: latest,
    older,
    nextNumber: (latest?.number ?? 0) + 1,
    dealName: name,
    negotiator: negotiator?.name ?? null,
    sender: circuit.sender?.name ?? null,
    owner: deal.projectOwnerName,
    counterpart,
    inCopy:
      negotiator && !sendsHimself && circuit.negotiatorEmail
        ? negotiator.name
        : null,
    canSend: circuit.canSend,
    canNoteReply: circuit.canNoteReply,
    canReopen:
      deal.canWrite &&
      latest?.source === "pds" &&
      latest.reopened === null &&
      REOPENABLE.includes(step?.id ?? "ctr"),
    mail,
    canSendFromMenu: canSendFromMenu && mail !== null,
    canKeepRecipient: can(access, "manage_network"),
    pdf: latest && {
      href: `${routes.dealMemoPdf(deal.id, latest.id)}?view=1`,
      name: dealMemos.pdf.file(name, latest.number),
    },
    said: memoSaids({
      dealName: name,
      negotiator: negotiator?.name ?? null,
      // Who prepares the contract once agreed (the `ctr` step).
      preparer: deal.projectOwnerName ?? negotiator?.name ?? null,
      prepares:
        access.personId !== null &&
        access.personId === (deal.projectOwnerId ?? negotiator?.id),
      sender: circuit.sender?.name ?? null,
      counterpart,
      nextNumber: (latest?.number ?? 0) + 1,
      director,
      negotiates: negotiator !== null && negotiator.id === access.personId,
      sends: circuit.sender !== null && circuit.sender.id === access.personId,
    }),
  };
}
