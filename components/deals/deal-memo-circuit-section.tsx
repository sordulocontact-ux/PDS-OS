import { DealMemoDoc } from "@/components/deals/deal-memo-doc";
import { DealMemoSendButton } from "@/components/deals/deal-memo-send-button";
import { DealMemoKeepQuestion } from "@/components/deals/deal-memo-keep-question";
import { DealMemoReply } from "@/components/deals/deal-memo-reply";
import { DealMemoWait } from "@/components/deals/deal-memo-wait";
import { PageSection } from "@/components/shell/page-section";
import { routes } from "@/lib/auth/redirects";
import type { DealMemo } from "@/lib/deals/memos";
import type { MemoPage } from "@/lib/deals/page-memo";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";

const t = dealMemos;

/**
 * The section « Deal memo » of a deal whose memo PDS writes (proto
 * « Parcours d'un deal » v5, `memoSec`): the latest memo as its document
 * (its state in its circuit, « Voir le PDF », its terms), then, on the
 * stage in progress, what follows it — sent and awaited (`waitBlock`), or
 * the answer received by mail, read for whoever does not check it
 * (`replyBlock`, the negotiator checks it in « Maintenant »). The earlier
 * versions folded below. Nothing written yet: no section. The direction
 * sends the validated memo from its « ⋯ » (Sacha 02/12/2026), and the
 * question « Enregistrer … dans le deal ? » follows a sending here.
 */
export function DealMemoCircuitSection({
  dealId,
  page,
  current,
}: {
  dealId: string;
  page: MemoPage;
  // The view is the stage in progress: the circuit's gestures are there.
  current: boolean;
}) {
  const { memo, step } = page;
  if (!memo) return null;
  const who = page.counterpart ?? t.circuit.page.theirSide;
  const reply = memo.replyMails[0] ?? null;
  const pdfOf = (m: DealMemo) => ({
    href: `${routes.dealMemoPdf(dealId, m.id)}?view=1`,
    name: t.pdf.file(page.dealName, m.number),
  });
  return (
    <PageSection
      id="deal-memo"
      title={t.section}
      // Its negotiator rewrites it: sent from where it is read too (Sacha
      // 17/12/2026), as from « Maintenant ».
      action={
        current && step?.id === "recap" && page.mine ? (
          <DealMemoSendButton
            dealId={dealId}
            said={page.said.toDirection}
            variant="outline"
            size="sm"
          />
        ) : undefined
      }
    >
      <div className="flex flex-col gap-3">
        <DealMemoDoc
          dealId={dealId}
          canReopen={current && page.canReopen}
          memo={memo}
          dealName={page.dealName}
          counterpart={page.counterpart}
          pdf={page.pdf}
          send={
            current && page.canSendFromMenu && page.mail
              ? {
                  draft: page.mail,
                  counterpart: who,
                  canNoteReply: page.canNoteReply,
                  canKeep: page.canKeepRecipient,
                  title: t.circuit.page.send(page.counterpart),
                }
              : null
          }
        />
        <DealMemoKeepQuestion dealId={dealId} />
        {current && step?.id === "wait" && (
          <DealMemoWait
            dealId={dealId}
            memo={memo}
            counterpart={who}
            inCopy={page.inCopy}
            canSend={page.canSend}
            canNoteReply={page.canNoteReply}
            noteSaid={page.said.note}
          />
        )}
        {current && step?.id === "reply" && !page.mine && reply && (
          <DealMemoReply
            dealId={dealId}
            memoId={memo.id}
            mail={reply}
            counterpart={who}
            gesture={false}
            readSaid={page.said.read}
            noteSaid={page.said.note}
            fixSaid={page.said.fix}
          />
        )}
        {page.older.length > 0 && (
          <details className="group flex flex-col gap-2">
            <summary className="w-fit cursor-pointer text-body-md font-medium text-[color:var(--text-secondary)]">
              {t.older}
            </summary>
            <div className="mt-2 flex flex-col gap-2">
              {page.older.map((m) => (
                <DealMemoDoc
                  key={m.id}
                  dealId={dealId}
                  memo={m}
                  dealName={page.dealName}
                  counterpart={page.counterpart}
                  pdf={m.source === "pds" ? pdfOf(m) : null}
                />
              ))}
            </div>
          </details>
        )}
      </div>
    </PageSection>
  );
}
