// Whether a mail of po@'s box is the counterpart's answer to a deal memo
// PDS sent (lot L5), decided by the code from the envelope only, never by
// reading the mail. The answer reaches PO's address of the deal
// (po+deal-<id>@, the memo's Reply-To), sometimes with the memo's PDF sent
// back: it must never become a new memo received
// (lib/email/deal-memo-inbox.ts). Pure.

/** A memo written by PDS and sent to the counterpart, of an open deal. */
export type SentMemo = {
  memoId: string;
  dealId: string;
  // Its mail's Message-ID as a key (lib/email/thread.ts); null when it was
  // sent another way (WhatsApp, their e-mail, in person).
  messageKey: string | null;
  // The deal's latest memo, sent, no answer noted yet, the deal in its
  // validated accord (the database checks it again when filing).
  waiting: boolean;
  // Who may answer it from their own address, lowercased: the addresses it
  // was sent to, and the deal's contacts.
  repliers: string[];
};

export type ReplyEnvelope = {
  from: string | null;
  to: string[];
  inReplyTo: string | null;
  references: string[];
};

/**
 * - `reply`: the counterpart's answer to `memo`, to file;
 * - `thread`: a mail in the thread of a memo's mail that is not an answer to
 *   file (the memo no longer waits, or a member of the team answered in
 *   copy): left in po@, never a new memo;
 * - null: not about a memo sent, the usual routing goes on.
 */
export type ReplyRoute = { kind: "reply"; memo: SentMemo } | { kind: "thread" };

export function memoReplyRoute(
  mail: ReplyEnvelope,
  memos: SentMemo[],
  {
    dealOfAddress,
    team,
  }: {
    // The deal a PO address belongs to (po+deal-<id>@), else null.
    dealOfAddress: (address: string) => string | null;
    // The team's own addresses (lowercased): never the counterpart.
    team: Set<string>;
  },
): ReplyRoute | null {
  const from = mail.from?.trim().toLowerCase();
  if (!from) return null;
  const counterpart = !team.has(from);

  // 1. In the thread of a memo's mail (In-Reply-To, References): a reply to
  //    the memo or to one of its reminders, sent in the same thread.
  const thread = new Set(
    [mail.inReplyTo, ...mail.references].filter((id): id is string =>
      Boolean(id),
    ),
  );
  const answered = memos.find(
    (m) => m.messageKey !== null && thread.has(m.messageKey),
  );
  if (answered) {
    // The deal's latest memo may be another one: the answer goes to it only
    // if this one still waits.
    return answered.waiting && counterpart
      ? { kind: "reply", memo: answered }
      : { kind: "thread" };
  }

  // 2. Out of the thread: to PO's address of a deal whose memo waits, from
  //    an address it was sent to (or a contact of the deal).
  if (!counterpart) return null;
  const tagged = new Set(
    mail.to.map(dealOfAddress).filter((id): id is string => Boolean(id)),
  );
  const memo = memos.find(
    (m) => m.waiting && tagged.has(m.dealId) && m.repliers.includes(from),
  );
  return memo ? { kind: "reply", memo } : null;
}
