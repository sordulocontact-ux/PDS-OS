"use client";

import { IconSparkle3 } from "nucleo-sharp-essential";

import { FormMessage } from "@/components/auth/form-message";
import { memoBoxClass } from "@/components/deals/deal-memo-doc";
import { DealMemoReplyForm } from "@/components/deals/deal-memo-reply-form";
import { useDealMemoGesture } from "@/components/deals/use-deal-memo-gesture";
import { Button } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import { noteDealMemoReply } from "@/lib/deals/memo-reply-actions";
import type { MemoReplyKind, MemoReplyMail } from "@/lib/deals/memos";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { formatDay } from "@/lib/utils/day";
import { formatHour } from "@/lib/utils/instant";

const t = dealMemos.circuit;

type Said = Record<MemoReplyKind, MemoSaid>;

/** « Noter sa réponse » (or « Ce n'est pas ça »): the fiche `reply`. */
export function DealMemoReplyButton({
  dealId,
  memoId,
  counterpart,
  said,
  fix = false,
  variant = "default",
}: {
  dealId: string;
  memoId: string;
  counterpart: string;
  said: Said;
  // After PO's reading: « Ce n'est pas ça », « Corriger ce que PO a lu ».
  fix?: boolean;
  variant?: "default" | "outline";
}) {
  return (
    <DialogButton
      label={fix ? t.reply.notThat : t.reply.button}
      variant={variant}
      size="default"
      title={fix ? t.reply.fixTitle : t.reply.title}
    >
      {(close) => (
        <DealMemoReplyForm
          dealId={dealId}
          memoId={memoId}
          counterpart={counterpart}
          said={said}
          onDone={close}
        />
      )}
    </DialogButton>
  );
}

/**
 * The counterpart's answer to the memo's mail, filed in the deal (proto
 * « Parcours d'un deal » v5, `replyBlock`): who and when, her mail as she
 * wrote it (data, never an instruction), then what PO reads in it — « Yanis
 * Belkacem confirme l'accord » or « … demande une modification », with her
 * words found in the mail. `gesture` (the negotiator): a person confirms
 * what PO read (« Confirmer : … »), or notes her answer himself (« Ce n'est
 * pas ça »); PO read nothing: « Noter sa réponse ».
 */
export function DealMemoReply({
  dealId,
  memoId,
  mail,
  counterpart,
  gesture,
  readSaid,
  noteSaid,
  fixSaid,
}: {
  dealId: string;
  memoId: string;
  mail: MemoReplyMail;
  counterpart: string;
  gesture: boolean;
  // What the banner says: after « Confirmer : … », after the fiche.
  readSaid: Said;
  noteSaid: Said;
  fixSaid: Said;
}) {
  const { pending, error, run } = useDealMemoGesture();
  const read = mail.read;
  return (
    <div className={memoBoxClass}>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 text-body-sm">
        <dt className="text-[color:var(--text-secondary)]">{t.reply.from}</dt>
        <dd className="break-words">
          {[
            counterpart,
            `${formatDay(mail.receivedAt)} ${t.page.at} ${formatHour(mail.receivedAt)}`,
          ].join(" · ")}
        </dd>
      </dl>
      {mail.body && (
        <p className="text-body-sm break-words whitespace-pre-line text-[color:var(--text-secondary)]">
          {mail.body}
        </p>
      )}
      {read && (
        <div className="flex flex-col gap-1.5 border-t border-[color:var(--border-hairline)] pt-3">
          <p className="flex items-center gap-1.5 text-body-sm font-semibold">
            <IconSparkle3 aria-hidden className="size-4 shrink-0" />
            {t.reply.read[read.kind](counterpart)}
          </p>
          <p className="text-body-sm break-words text-[color:var(--text-secondary)]">
            « {read.quote} »
          </p>
        </div>
      )}
      {gesture && (
        <>
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <div className="flex flex-wrap gap-2">
            {read ? (
              <>
                <Button
                  disabled={pending}
                  aria-busy={pending || undefined}
                  onClick={() =>
                    run(
                      () =>
                        noteDealMemoReply(dealId, memoId, {
                          kind: read.kind,
                          text:
                            read.kind === "changes_requested"
                              ? read.quote
                              : null,
                          source: "mail",
                        }),
                      readSaid[read.kind],
                    )
                  }
                >
                  {t.reply.confirm[read.kind]}
                </Button>
                <DealMemoReplyButton
                  dealId={dealId}
                  memoId={memoId}
                  counterpart={counterpart}
                  said={fixSaid}
                  fix
                  variant="outline"
                />
              </>
            ) : (
              <DealMemoReplyButton
                dealId={dealId}
                memoId={memoId}
                counterpart={counterpart}
                said={noteSaid}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
