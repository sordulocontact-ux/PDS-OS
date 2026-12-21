"use client";

import { useState } from "react";

import { askKeepRecipient } from "@/components/deals/use-memo-keep-question";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { mailDealMemo } from "@/lib/deals/memo-circuit-actions";
import type { MemoMailDraft } from "@/lib/deals/memo-mail-draft";
import {
  isNewAddress,
  memoAddress,
  memoRecipientName,
} from "@/lib/deals/memo-mail-recipient";
import { memoNext } from "@/lib/deals/page-memo-results";
import { DEFAULT_REMINDER_RHYTHM } from "@/lib/deals/memo-reminders";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { mail } from "@/lib/i18n/fr/mail";

const fr = { dealMemos, mail };
const t = fr.dealMemos.circuit;

/** The fields of the memo's mail, in the order they are checked. */
export const MEMO_MAIL_IDS = {
  to: "memo-mail-to",
  subject: "memo-mail-subject",
  message: "memo-mail-message",
  reminders: "memo-mail-reminders",
} as const;

/**
 * The memo's mail being written (DealMemoMailForm): « À », the subject, the
 * message and the reminders; each missing field said in red once « Envoyer »
 * was tried, the first one focused, never a button disabled for it. Sent to
 * an address the deal did not know, « Enregistrer … dans le deal ? » is
 * asked (whoever manages the Réseau, `canKeep`).
 */
export function useMemoMail({
  dealId,
  memoId,
  dealName,
  draft,
  canKeep,
  onDone,
}: {
  dealId: string;
  memoId: string;
  dealName: string;
  draft: MemoMailDraft;
  canKeep: boolean;
  onDone?: () => void;
}) {
  const [email, setEmail] = useState(draft.to?.email ?? "");
  const [subject, setSubject] = useState(draft.subject);
  const [message, setMessage] = useState(draft.message);
  // « Relance »: its rhythm in hours, null for none.
  const [reminderEvery, setReminderEvery] = useState<number | null>(
    DEFAULT_REMINDER_RHYTHM,
  );
  const [tried, setTried] = useState(false);
  const typed = email.trim();
  const recipient = memoRecipientName(draft, typed);
  const gesture = useDealMemoGesture(() => {
    if (canKeep && isNewAddress(draft, typed))
      askKeepRecipient({ dealId, email: typed, contact: draft.contact });
    onDone?.();
  });
  const valid = {
    to: memoAddress.safeParse(typed).success,
    subject: subject.trim() !== "",
    message: message.trim() !== "",
  };
  const missing = {
    to:
      !tried || valid.to
        ? undefined
        : typed
          ? t.mail.toInvalid
          : t.mail.toMissing,
    subject: tried && !valid.subject ? fr.mail.subjectMissing : undefined,
    message: tried && !valid.message ? t.page.messageMissing : undefined,
  };

  function send() {
    setTried(true);
    const first = (["to", "subject", "message"] as const).find(
      (key) => !valid[key],
    );
    if (first) return document.getElementById(MEMO_MAIL_IDS[first])?.focus();
    gesture.run(
      () =>
        mailDealMemo(dealId, memoId, {
          to: typed,
          subject,
          message,
          reminderEvery,
        }),
      {
        done: t.page.results.mailed(recipient, draft.cc?.name ?? null),
        next: [memoNext(recipient, t.acts.wait, dealName)],
      },
    );
  }

  return {
    values: { email, subject, message, reminderEvery },
    set: { email: setEmail, subject: setSubject, message: setMessage },
    setReminderEvery,
    // Whom « À » is for, said in the empty field (« Adresse e-mail de Malo
    // Rive »), not under it (Sacha 17/12/2026).
    recipient,
    missing,
    send,
    pending: gesture.pending,
    error: gesture.error,
  };
}
