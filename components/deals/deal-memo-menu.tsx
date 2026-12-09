"use client";

import {
  IconEyeOpen,
  IconPaperPlane2,
  IconPenWriting2,
} from "nucleo-sharp-essential";
import dynamic from "next/dynamic";
import { useState } from "react";

import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { IconDownload } from "@/components/icons";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { reopenDealMemo } from "@/lib/deals/memo-circuit-actions";
import type { MemoMailDraft } from "@/lib/deals/memo-mail-draft";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { dealMemos, dialogs };
const t = fr.dealMemos.circuit.menu;

// The mail's form, loaded when the direction first opens it.
const DealMemoMailForm = dynamic(() =>
  import("@/components/deals/deal-memo-mail-form").then(
    (m) => m.DealMemoMailForm,
  ),
);

/** « ⋯ › Envoyer », the direction's: the mail of « Maintenant » as is. */
export type MemoMenuSend = {
  draft: MemoMailDraft;
  counterpart: string;
  canNoteReply: boolean;
  canKeep: boolean;
  // « Envoyer le deal memo à Malo Rive »
  title: string;
};

/**
 * « ⋯ » of a deal memo written in PDS OS (Sacha 02/12/2026): « Voir » (its
 * PDF beside the page), « Télécharger », and « Modifier » even once
 * validated — the memo goes back to the negotiation, its terms are changed
 * and its next version goes to the direction again (reopenDealMemo).
 * « Envoyer » for the direction once it is validated (Sacha 02/12/2026):
 * the sender's mail, in a modal, « Maintenant » staying the sender's.
 */
export function DealMemoMenu({
  dealId,
  memoId,
  name,
  pdf,
  canReopen,
  send = null,
  dealName,
}: {
  dealId: string;
  memoId: string;
  // « Deal memo n° 1 · Malo Rive · Dernier tram », named by the button.
  name: string;
  // The PDF read in the browser (`?view=1`); without it, downloaded.
  pdf: { href: string; name: string } | null;
  canReopen: boolean;
  send?: MemoMenuSend | null;
  dealName: string;
}) {
  const [confirm, setConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const { pending, error, run } = useDealMemoGesture(() => setConfirm(false));
  const download = pdf?.href.replace(/[?&]view=1$/, "");
  const actions: RowAction[] = [
    ...(send
      ? [
          {
            key: "send",
            label: t.send,
            icon: IconPaperPlane2,
            onSelect: () => setSending(true),
          },
        ]
      : []),
    ...(pdf
      ? [
          {
            key: "view",
            label: t.view,
            icon: IconEyeOpen,
            onSelect: () => window.open(pdf.href, "_blank", "noreferrer"),
          },
          {
            key: "download",
            label: t.download,
            icon: IconDownload,
            onSelect: () => {
              const link = document.createElement("a");
              link.href = download ?? pdf.href;
              link.download = pdf.name;
              link.click();
            },
          },
        ]
      : []),
    ...(canReopen
      ? [
          {
            key: "edit",
            label: t.edit,
            icon: IconPenWriting2,
            onSelect: () => setConfirm(true),
          },
        ]
      : []),
  ];
  return (
    <>
      <RowActions label={t.label(name)} actions={actions} />
      {send && (
        <FormDialog
          open={sending}
          onOpenChange={setSending}
          title={send.title}
          closeLabel={fr.dialogs.close}
          size="medium"
        >
          <DealMemoMailForm
            dealId={dealId}
            memoId={memoId}
            dealName={dealName}
            draft={send.draft}
            pdf={pdf}
            counterpart={send.counterpart}
            canNoteReply={send.canNoteReply}
            canKeep={send.canKeep}
            onDone={() => setSending(false)}
          />
        </FormDialog>
      )}
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title={t.editTitle}
        description={t.editBody}
        cancelLabel={fr.dialogs.cancel}
        closeLabel={fr.dialogs.close}
        confirmLabel={t.editConfirm}
        pendingLabel={t.editPending}
        pending={pending}
        error={error ?? undefined}
        onConfirm={() =>
          run(() => reopenDealMemo(dealId, memoId), { done: t.edited })
        }
      />
    </>
  );
}
