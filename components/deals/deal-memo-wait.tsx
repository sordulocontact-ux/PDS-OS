"use client";

import { FormMessage } from "@/components/auth/form-message";
import { memoBoxClass } from "@/components/deals/deal-memo-doc";
import { DealMemoReplyButton } from "@/components/deals/deal-memo-reply";
import { nowSecondary } from "@/components/deals/now-classes";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { remindDealMemo } from "@/lib/deals/memo-reply-actions";
import type { DealMemo, MemoReplyKind } from "@/lib/deals/memos";
import type { MemoSaid } from "@/lib/deals/page-memo-results";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { formatDay } from "@/lib/utils/day";
import { formatHour } from "@/lib/utils/instant";

const t = dealMemos.circuit;

/** « Envoyé le Jeu. 10/12/2026 à 16:12 · Glen en copie · relance tous les
 * 2 jours à 10 h », or « Envoyé par WhatsApp le Jeu. 10/12/2026 ». */
function sentLine(memo: DealMemo, inCopy: string | null): string | null {
  if (!memo.sent) return null;
  if (memo.sentChannel && memo.sentChannel !== "email")
    return t.page.sentWay[memo.sentChannel](
      formatDay(memo.sentOn ?? memo.sent.at),
    );
  const reminding = memo.reminders.on && !memo.reminders.doneAt;
  return [
    t.mail.sentOn(formatDay(memo.sent.at), formatHour(memo.sent.at)),
    inCopy && t.mail.inCopy(inCopy),
    reminding &&
      t.mail.rhythmOn(
        t.mail.rhythms[memo.reminders.every] ?? t.mail.rhythms[24],
      ),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * The memo sent, its answer awaited (proto « Parcours d'un deal » v5,
 * `waitBlock`), under its card: how and when it left; by e-mail, its sender
 * may « Relancer » in the same thread (the reminders run by
 * themselves, at their rhythm); sent another way, « Noter sa réponse » when it comes. Who is
 * awaited is said once, in « Maintenant ».
 */
export function DealMemoWait({
  dealId,
  memo,
  counterpart,
  inCopy,
  canSend,
  canNoteReply,
  noteSaid,
}: {
  dealId: string;
  memo: DealMemo;
  counterpart: string;
  inCopy: string | null;
  canSend: boolean;
  canNoteReply: boolean;
  noteSaid: Record<MemoReplyKind, MemoSaid>;
}) {
  const remind = useWriteSubmit(undefined, t.remind.done(counterpart));
  const line = sentLine(memo, inCopy);
  const byMail = !memo.sentChannel || memo.sentChannel === "email";
  const relance = byMail && canSend;
  const note = !byMail && canNoteReply;
  if (!line && !relance && !note) return null;
  return (
    <div className={memoBoxClass}>
      {line && <p className={nowSecondary}>{line}</p>}
      {remind.error && <FormMessage kind="error">{remind.error}</FormMessage>}
      {(relance || note) && (
        <div className="flex flex-wrap gap-2">
          {relance && (
            <Button
              variant="outline"
              size="sm"
              disabled={remind.pending}
              aria-busy={remind.pending || undefined}
              onClick={() => remind.run(() => remindDealMemo(dealId, memo.id))}
            >
              {t.remind.button}
            </Button>
          )}
          {note && (
            <DealMemoReplyButton
              dealId={dealId}
              memoId={memo.id}
              counterpart={counterpart}
              said={noteSaid}
            />
          )}
        </div>
      )}
    </div>
  );
}
