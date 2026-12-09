"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { sendDealMemoOtherwise } from "@/lib/deals/memo-circuit-actions";
import { MEMO_OTHER_CHANNELS, type MemoOtherChannel } from "@/lib/deals/memos";
import { memoNext, type MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

const t = dealMemos.circuit;

/** Today in Paris, « AAAA-MM-JJ » (the day it left, by default). */
const todayInParis = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(
    new Date(),
  );

/**
 * The fiche « Je l'ai envoyé autrement » (proto « Parcours d'un deal » v5,
 * fiche `other`): by WhatsApp, their e-mail or in person, and the day. It
 * validates nothing: the counterpart's answer is then awaited, noted by
 * hand (« Noter sa réponse »).
 */
export function DealMemoOtherForm({
  dealId,
  memoId,
  counterpart,
  canNoteReply,
  dealName,
  onDone,
}: {
  dealId: string;
  memoId: string;
  counterpart: string;
  canNoteReply: boolean;
  dealName: string;
  onDone: () => void;
}) {
  const [channel, setChannel] = useState<MemoOtherChannel | null>(null);
  const [sentOn, setSentOn] = useState(todayInParis);
  const [tried, setTried] = useState(false);
  const { pending, error, run } = useDealMemoGesture(onDone);
  const missing = {
    channel: tried && !channel ? t.other.channelRequired : undefined,
    sentOn: tried && !sentOn ? t.other.dayRequired : undefined,
  };

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (!channel || !sentOn) return;
    const said: MemoSaid = {
      done: t.page.results.other(t.other.channels[channel]),
      next: canNoteReply
        ? [memoNext(null, t.page.results.noteReply(counterpart), dealName)]
        : undefined,
    };
    run(() => sendDealMemoOtherwise(dealId, memoId, { channel, sentOn }), said);
  }

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
      <FormRows>
        <ChipChoice
          name="channel"
          legend={t.other.by}
          required
          options={MEMO_OTHER_CHANNELS.map((value) => ({
            value,
            label: t.other.channels[value],
          }))}
          value={channel}
          onChange={setChannel}
          error={missing.channel}
        />
        <Field
          id="memo-sent-on"
          name="sentOn"
          type="date"
          label={t.other.on}
          required
          max={todayInParis()}
          value={sentOn}
          onChange={(event) => setSentOn(event.target.value)}
          error={missing.sentOn}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.other.submit}
        onCancel={onDone}
      />
    </form>
  );
}
