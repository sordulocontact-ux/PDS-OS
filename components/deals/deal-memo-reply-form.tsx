"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { noteDealMemoReply } from "@/lib/deals/memo-reply-actions";
import type { MemoReplyKind } from "@/lib/deals/memos";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

const t = dealMemos.circuit;

const KINDS = ["confirmed", "changes_requested"] as const;

/**
 * The fiche « Noter sa réponse » (proto « Parcours d'un deal » v5, fiche
 * `reply`), or « Corriger ce que PO a lu » after « Ce n'est pas ça »
 * (`fix`): the counterpart confirms the accord or asks for a change — what
 * must change then written, required. Noted by a person (source `manual`):
 * confirmed → the contract; a change → back to the negotiation.
 */
export function DealMemoReplyForm({
  dealId,
  memoId,
  counterpart,
  said,
  onDone,
}: {
  dealId: string;
  memoId: string;
  counterpart: string;
  // What the banner says, by her answer.
  said: Record<MemoReplyKind, MemoSaid>;
  onDone: () => void;
}) {
  const [kind, setKind] = useState<MemoReplyKind | null>(null);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const { pending, error, run } = useDealMemoGesture(onDone);
  const changes = kind === "changes_requested";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (!kind || (changes && !reason.trim())) return;
    run(
      () =>
        noteDealMemoReply(dealId, memoId, {
          kind,
          text: changes ? reason.trim() : null,
          source: "manual",
        }),
      said[kind],
    );
  }

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={submit}>
      <FormRows>
        <ChipChoice
          name="kind"
          legend={counterpart}
          required
          options={KINDS.map((value) => ({
            value,
            label: t.reply.kinds[value],
          }))}
          value={kind}
          onChange={setKind}
          error={tried && !kind ? t.reply.kindRequired : undefined}
        />
        {changes && (
          <TextareaField
            id="memo-reply-reason"
            name="reason"
            label={t.reply.reason}
            required
            rows={3}
            maxLength={2000}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            error={
              tried && !reason.trim()
                ? dealMemos.errors.reason_required
                : undefined
            }
          />
        )}
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.reply.submit}
        onCancel={onDone}
      />
    </form>
  );
}
