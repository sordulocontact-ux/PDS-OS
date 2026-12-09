import "server-only";

import type { MemoCircuit } from "@/lib/deals/memo-circuit-queries";
import { memoRecipientContact } from "@/lib/deals/memo-mail-queries";
import type { DealMemo } from "@/lib/deals/memos";
import { dealName } from "@/lib/deals/names";
import type { Deal } from "@/lib/deals/types";
import { emailEnabled } from "@/lib/email/send";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { createClient } from "@/lib/supabase/server";

// The mail of the validated memo to the counterpart (proto `mailBlock`),
// everything PDS OS knows pre-filled (never retyped): « À » the deal's
// contact, « Cc » its negotiator, the memo's PDF joined, the subject and the
// message, both editable. « À » is pre-filled and stays editable (Sacha
// 02/12/2026), checked by the action; « Cc » is read again by the gesture,
// never taken from the browser.

export type MemoMailPerson = { name: string; email: string };

export type MemoMailDraft = {
  // The address known; null: « À » starts empty.
  to: MemoMailPerson | null;
  // The deal's contact it is addressed to, even without an address (named
  // beside « À »).
  contact: string | null;
  // The negotiator, unless he sends it himself or has no address.
  cc: MemoMailPerson | null;
  // The joined file's name.
  attachment: string;
  subject: string;
  message: string;
  // PDS OS sends e-mails here (po@'s SMTP).
  canEmail: boolean;
};

const t = dealMemos.circuit.mail;

// « jeudi 10 décembre », the day of the call in the message.
const callDayFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Europe/Paris",
});

/** The day of the deal's latest call that took place, said in words. */
async function lastCallDay(dealId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("calls")
    .select("occurred_at")
    .eq("deal_id", dealId)
    .lte("occurred_at", new Date().toISOString())
    .order("occurred_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("lastCallDay:", error.message);
  return data?.occurred_at
    ? callDayFormat.format(new Date(data.occurred_at))
    : null;
}

export async function loadMemoMailDraft(
  deal: Deal,
  memo: DealMemo,
  circuit: MemoCircuit,
): Promise<MemoMailDraft> {
  // A memo received goes back to the address that sent it.
  const latestFrom = memo.source === "pds" ? null : (memo.email?.from ?? null);
  const [contact, callDay] = await Promise.all([
    latestFrom
      ? null
      : memoRecipientContact({
          id: deal.id,
          counterpartId: deal.counterpartId,
          artistId: deal.artistId,
        }),
    lastCallDay(deal.id),
  ]);
  const to = latestFrom
    ? { name: latestFrom, email: latestFrom }
    : contact?.email
      ? { name: contact.name, email: contact.email }
      : null;
  const name = dealName(deal);
  const negotiator = deal.assignee;
  const sendsHimself =
    negotiator !== null && circuit.sender?.id === negotiator.id;
  const cc =
    negotiator && !sendsHimself && circuit.negotiatorEmail
      ? { name: negotiator.name, email: circuit.negotiatorEmail }
      : null;
  return {
    to,
    contact: contact?.name ?? null,
    cc,
    attachment:
      memo.source === "pds" || memo.files.length === 0
        ? dealMemos.pdf.file(name, memo.number)
        : memo.files.map((f) => f.name).join(", "),
    subject: t.defaultSubject(name),
    message: t.defaultMessage({
      // A name of the Réseau, never an address.
      firstName: contact ? (contact.name.split(" ")[0] ?? null) : null,
      negotiator: sendsHimself ? null : (negotiator?.name ?? null),
      callDay,
      deal: name,
    }),
    canEmail: emailEnabled(),
  };
}
