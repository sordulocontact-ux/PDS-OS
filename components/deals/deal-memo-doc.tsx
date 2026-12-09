import { MemoTermsCheck } from "@/components/deals/memo-terms-check";
import { Button } from "@/components/ui/button";
import {
  DealMemoMenu,
  type MemoMenuSend,
} from "@/components/deals/deal-memo-menu";
import { DocumentCard } from "@/components/ui/document-card";
import { StatusDot } from "@/components/ui/status-dot";
import type { DealMemo } from "@/lib/deals/memos";
import type { DealObjective } from "@/lib/deals/objective";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { dealMemoCircuitTone, type Tone } from "@/lib/ui/state-tones";

const t = dealMemos.circuit;

/** The frame of what follows the memo in its circuit (proto `.box`): the
 * sending awaited, the answer received — a white card like its neighbours. */
export const memoBoxClass =
  "flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4";

/** « Voir le PDF » of a memo written in PDS OS, opened in the browser
 * beside the page (a new tab: the page stays). */
export function MemoPdfLink({
  pdf,
  size = "sm",
}: {
  pdf: { href: string; name: string };
  size?: "sm" | "default";
}) {
  return (
    <Button
      variant="outline"
      size={size}
      nativeButton={false}
      render={<a href={pdf.href} target="_blank" rel="noreferrer" />}
      aria-label={t.page.viewPdfNamed(pdf.name)}
    >
      {t.page.viewPdf}
    </Button>
  );
}

/** Where the memo stands in its circuit, in words and its tone (proto
 * `memoSec`): À valider, Validé par …, Envoyé à … (or autrement), Réponse
 * reçue, Confirmé par … */
export function memoCircuitStatus(
  memo: DealMemo,
  counterpart: string | null,
): { label: string; tone: Tone } {
  const s = t.statuses;
  const who = memo.recipientName ?? counterpart ?? t.page.theirSide;
  if (memo.reopened)
    return {
      label: s.reopenedBy(memo.reopened.by ?? t.page.theirSide),
      tone: dealMemoCircuitTone.changes,
    };
  if (memo.reply?.kind === "confirmed")
    return { label: s.confirmed, tone: dealMemoCircuitTone.confirmed };
  if (memo.reply)
    return { label: s.changesBy(who), tone: dealMemoCircuitTone.changes };
  if (memo.sent && memo.replyMails.length > 0)
    return { label: s.replyReceived, tone: dealMemoCircuitTone.replyReceived };
  if (memo.sent)
    return {
      label:
        memo.sentChannel && memo.sentChannel !== "email"
          ? s.sentOtherwise(t.other.channels[memo.sentChannel])
          : s.sentTo(who),
      tone: dealMemoCircuitTone.sent,
    };
  if (memo.status === "validated")
    return {
      label: s.validated,
      tone: dealMemoCircuitTone.validated,
    };
  if (memo.changes)
    return { label: dealMemos.changes.done, tone: dealMemoCircuitTone.changes };
  return { label: s.toValidate, tone: dealMemoCircuitTone.toValidate };
}

/**
 * A deal memo written by PDS as its document (proto « Parcours d'un deal »
 * v5, `memoSec`; docs/VISION-UX.md rule 18): « Deal memo n° 2 · BOBYTO ·
 * BENDO », its state in its circuit under it, « ⋯ » (see, download,
 * change), then its terms read (a split one line a party).
 */
export function DealMemoDoc({
  memo,
  dealName,
  counterpart,
  pdf,
  objective = null,
  withStatus = true,
  dealId,
  canReopen = false,
  send = null,
}: {
  // Its « ⋯ » (DealMemoMenu): see, download, change even once validated.
  dealId: string;
  canReopen?: boolean;
  // « ⋯ › Envoyer », the direction's (its mail in a modal).
  send?: MemoMenuSend | null;
  memo: DealMemo;
  dealName: string;
  counterpart: string | null;
  pdf: { href: string; name: string } | null;
  // The validated objective: each term says whether it is within it (the
  // direction deciding, Sacha 02/12/2026: the memo as its document there too).
  objective?: DealObjective | null;
  // False where the reader is the one deciding it (« Valider le deal memo
  // n° 1 » says it): no « À valider » pill (Sacha 02/12/2026).
  withStatus?: boolean;
}) {
  const status = memoCircuitStatus(memo, counterpart);
  const name = t.page.docName(memo.number, dealName);
  return (
    <DocumentCard
      name={name}
      // Its state under its name, nothing else (Sacha 02/12/2026: « supprime
      // Rédigé par …, mets juste validé »).
      line={
        withStatus && (
          <StatusDot tone={status.tone} label={status.label} showLabel />
        )
      }
      action={
        <DealMemoMenu
          dealId={dealId}
          memoId={memo.id}
          name={name}
          pdf={pdf}
          canReopen={canReopen}
          send={send}
          dealName={dealName}
        />
      }
    >
      {memo.terms.length > 0 && (
        <div className="px-3.5 py-3.5">
          <MemoTermsCheck terms={memo.terms} objective={objective} />
        </div>
      )}
    </DocumentCard>
  );
}
