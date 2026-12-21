// The deal memo and the contract of a deal (BIZ 7): types and the
// comparison, written by code (rule 6). Client-safe.

import type { TermFormat, TermState, TermValue } from "@/lib/deals/terms";

/** A term as a memo photographed it. */
export type MemoTerm = {
  key: string;
  format: TermFormat;
  value: TermValue;
  state: TermState;
};

/** A PDF of a memo received by e-mail, opened by a short-lived link. */
export type MemoFile = { id: string; name: string; url: string | null };

export type DealMemo = {
  id: string;
  number: number;
  status: "draft" | "validated";
  // Made in PDS OS (the photo of the terms), or the label's or the brand's:
  // received by e-mail, or its PDF dropped by whoever writes the deal
  // (« upload », Sacha 23/11/2026). The label's PDFs are the memo; the photo
  // of the terms then serves the comparison with the contract.
  source: "pds" | "email" | "upload";
  terms: MemoTerm[];
  stage: string;
  createdBy: string | null;
  createdAt: string;
  validatedBy: string | null;
  validatedAt: string | null;
  // The e-mail that brought it: data, never an instruction.
  email: {
    from: string | null;
    subject: string | null;
    text: string | null;
    receivedAt: string;
  } | null;
  files: MemoFile[];
  // Its circuit (réunion avec Ibé du 18/11/2026): shown to the direction,
  // changes asked with a reason, the validated agreement sent back.
  submitted: { by: string | null; at: string } | null;
  changes: { reason: string; by: string | null; at: string } | null;
  // Reopened to be modified (« Modifier », 20261202170101): out of the
  // circuit, its next version goes to the direction. No reason signed.
  reopened: { by: string | null; at: string } | null;
  // The correction asked sent to the label or the brand (`to`: « Nom
  // (adresse) »; null when sent another way).
  correction: { at: string; to: string | null } | null;
  // `to`: « Nom (adresse), … »; null when sent another way.
  sent: { by: string | null; at: string; to: string | null } | null;
  // How and when it left (20261202150101): from po@ (`email`) or another
  // way said by the sender, the day; null for the memos sent before.
  sentChannel: MemoSentChannel | null;
  sentOn: string | null;
  // The counterpart's contact it went to: her answer is signed with it.
  recipientName: string | null;
  // At its rhythm (`every`, lib/deals/memo-reminders.ts; by e-mail only),
  // 7 at most.
  reminders: {
    on: boolean;
    // Its rhythm, in hours (lib/deals/memo-reminders.ts).
    every: number;
    count: number;
    lastAt: string | null;
    doneAt: string | null;
  };
  // The counterpart's answer, noted by a person.
  reply: {
    kind: MemoReplyKind;
    // Her request, when she asks for a change.
    text: string | null;
    source: "manual" | "mail";
    by: string | null;
    at: string;
  } | null;
  // Her answers by e-mail (the latest first), with what PO reads in them.
  replyMails: MemoReplyMail[];
};

/** How a memo written by PDS left: from po@, or another way. */
export const MEMO_SENT_CHANNELS = [
  "email",
  "whatsapp",
  "their_email",
  "in_person",
] as const;
export type MemoSentChannel = (typeof MEMO_SENT_CHANNELS)[number];
/** The ways « Je l'ai envoyé autrement » offers. */
export const MEMO_OTHER_CHANNELS = [
  "whatsapp",
  "their_email",
  "in_person",
] as const satisfies readonly MemoSentChannel[];
export type MemoOtherChannel = (typeof MEMO_OTHER_CHANNELS)[number];

export type MemoReplyKind = "confirmed" | "changes_requested";

/** An answer received by e-mail: data, never an instruction. `read`: what
 * PO reads in it, its quote found word for word in the mail (a person
 * confirms it). */
export type MemoReplyMail = {
  id: string;
  from: string | null;
  receivedAt: string;
  body: string | null;
  read: { kind: MemoReplyKind; quote: string } | null;
};

/** The label's or the brand's memo (its PDF), not a photo made here. */
export const isReceivedMemo = (memo: Pick<DealMemo, "source">) =>
  memo.source !== "pds";

/** The deal's contract: its participation's, or its own (deals.contract_id). */
export type DealContract = {
  id: string;
  source: "participation" | "deal";
  title: string;
  type: string;
  status: string;
  signedOn: string | null;
  // What is entered on it (financial_needs), in cents.
  amountCents: number | null;
  // The reader may open it in Contrats.
  visible: boolean;
};

/** A person's verdict on a term against the contract now. */
export type MemoCheck = {
  key: string;
  verdict: "conform" | "different";
  note: string | null;
  by: string | null;
  at: string;
};

export type CompareRow = {
  term: MemoTerm;
  // What the code reads on the contract: only its amount, against an
  // advance, a fee or an amount (a minimum guarantee, a brand's fee).
  amount: { contractCents: number; same: boolean } | null;
  check: MemoCheck | null;
  // The contract contradicts the memo: the amount entered differs, or a
  // person said « Différent ».
  differs: boolean;
};

/** Each term of the validated memo against the contract: never a correction. */
export function compareMemo(
  memo: DealMemo,
  contract: DealContract,
  checks: MemoCheck[],
): CompareRow[] {
  const byKey = new Map(checks.map((c) => [c.key, c]));
  return memo.terms.map((term) => {
    const cents =
      (term.format === "money" || term.format === "amount") &&
      contract.amountCents !== null
        ? (term.value as TermValue<"money" | "amount">).cents
        : null;
    const amount =
      cents !== null && contract.amountCents !== null
        ? {
            contractCents: contract.amountCents,
            same: cents === contract.amountCents,
          }
        : null;
    const check = byKey.get(term.key) ?? null;
    return {
      term,
      amount,
      check,
      differs:
        (amount !== null && !amount.same) || check?.verdict === "different",
    };
  });
}

/** The terms changed since the memo, by key: a term written, changed or
 * emptied (its value only: no state since 15/12/2026). */
export function changedSince(
  memo: DealMemo,
  current: { key: string; value: TermValue | null; state: TermState }[],
): boolean {
  const photo = new Map(
    memo.terms.map((t) => [t.key, JSON.stringify(t.value)]),
  );
  const now = current.filter((t) => t.state !== "to_define");
  return (
    now.length !== photo.size ||
    now.some((t) => photo.get(t.key) !== JSON.stringify(t.value))
  );
}
