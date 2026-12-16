import { DealMemoDoc } from "@/components/deals/deal-memo-doc";
import { DealMemoMailForm } from "@/components/deals/deal-memo-mail-form";
import { DealMemoRecapNow } from "@/components/deals/deal-memo-recap-now";
import { DealMemoReply } from "@/components/deals/deal-memo-reply";
import { DealMemoValidateNow } from "@/components/deals/deal-memo-validate-now";
import { nowHeading, nowSecondary } from "@/components/deals/now-classes";
import { NowFrame } from "@/components/shell/journey/now-card";
import {
  ResultBanner,
  UnlessResultBanner,
} from "@/components/shell/module/result-banner";
import { ReturnCallout } from "@/components/ui/return-callout";
import type { DealObjective } from "@/lib/deals/objective";
import type { MemoPage } from "@/lib/deals/page-memo";
import { MEMO_RESULT_AT } from "@/lib/deals/page-memo-results";
import type { termCounts } from "@/lib/deals/term-groups";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { deals } from "@/lib/i18n/fr/deals";

const t = dealMemos.circuit;

/** The request for changes the new version answers, signed (proto
 * `motif()`): the counterpart's, else the direction's. */
function Motif({ page }: { page: MemoPage }) {
  const memo = page.memo;
  if (!page.step?.again || !memo) return null;
  if (memo.reply?.kind === "changes_requested" && memo.reply.text)
    return (
      <ReturnCallout
        by={page.counterpart ?? t.page.theirSide}
        outcome={t.page.motif.counterpart}
        note={memo.reply.text}
      />
    );
  if (memo.changes)
    return (
      <ReturnCallout
        by={memo.changes.by ?? t.page.theDirection}
        outcome={t.page.motif.direction}
        note={memo.changes.reason}
      />
    );
  return null;
}

type Counts = ReturnType<typeof termCounts>;

/** What the negotiator does first on the terms (proto « Négociation » v1,
 * `nowCard`): check what PO read, else define the terms, else write the
 * memo. */
function recapAct(counts: Counts, again: boolean): string {
  const w = dealNegotiation.wait;
  if (counts.check > 0) return w.check(counts.check);
  if (counts.done === 0 && !again) return w.define;
  return again ? t.acts.recapAgain : t.acts.recap;
}

/** « En attente de Glen : rédiger le deal memo. », for whoever has no
 * gesture on the step (the proto's `waitingFor()`). */
function waitLine(page: MemoPage, counts: Counts): string | null {
  const step = page.step;
  if (!step) return null;
  const direction = t.page.direction;
  const who = page.counterpart ?? t.page.theirSide;
  switch (step.id) {
    case "recap":
      return t.page.waitFor(
        page.negotiator ?? direction,
        recapAct(counts, step.again),
      );
    case "memo":
      return t.page.waitFor(direction, t.acts.memo);
    case "send":
      return t.page.waitFor(page.sender ?? direction, t.acts.send(who));
    case "wait": {
      const channel = page.memo?.sentChannel;
      const byMail = !channel || channel === "email";
      return t.page.waitFor(who, byMail ? t.acts.wait : t.page.waitOther);
    }
    case "reply":
      return t.page.waitFor(page.negotiator ?? direction, t.acts.reply(who));
    // The project's owner prepares the contract, else the negotiator
    // (PDS MIC, 20261204100101).
    case "ctr":
      return t.page.waitFor(
        page.owner ?? page.negotiator ?? direction,
        t.acts.ctr,
      );
  }
}

/**
 * « Maintenant » of a deal whose memo PDS writes (proto « Parcours d'un
 * deal » v5, `nowCard`), one gesture at a time, its result said on top
 * (ResultBanner): the negotiator writes it (« Envoyer le deal memo à la
 * direction », the request for changes signed above); the direction
 * validates it, its terms read against the objective; its sender sends it
 * (the mail right here); the negotiator checks the answer PO read. Whoever
 * has no gesture reads who is awaited, quiet — the counterpart's answer
 * included. The contract's step (`ctr`) is its preparer's own « Maintenant »
 * (DealNow's contract step): the others read « En attente de Lina Haddad :
 * préparer le contrat ».
 */
export function DealMemoCircuitNow({
  dealId,
  page,
  counts,
  written,
  objective,
}: {
  dealId: string;
  page: MemoPage;
  // The terms of « Négociation » by group: PO's readings still to check,
  // the agreed ones, the empty ones.
  counts: Counts;
  // The keys of the terms written in « Négociation » (not « à définir »).
  written: string[];
  objective: DealObjective | null;
}) {
  const { step, memo } = page;
  if (!step || (step.id === "ctr" && page.mine)) return null;
  const label = deals.page.now;
  const banner = <ResultBanner at={MEMO_RESULT_AT} />;
  const who = page.counterpart ?? t.page.theirSide;
  const reply = memo?.replyMails[0] ?? null;
  if (page.mine && step.id === "recap")
    return (
      <NowFrame label={label}>
        {banner}
        <DealMemoRecapNow
          dealId={dealId}
          again={step.again}
          motif={<Motif page={page} />}
          counts={counts}
          written={written}
          said={page.said.toDirection}
        />
      </NowFrame>
    );
  if (page.mine && step.id === "memo" && memo)
    return (
      <NowFrame label={label}>
        {banner}
        <DealMemoValidateNow
          dealId={dealId}
          memoId={memo.id}
          number={memo.number}
          validated={page.said.validated}
          changes={page.said.changes}
        >
          <DealMemoDoc
            dealId={dealId}
            canReopen={page.canReopen}
            memo={memo}
            dealName={page.dealName}
            counterpart={page.counterpart}
            pdf={page.pdf}
            objective={objective}
            withStatus={false}
          />
        </DealMemoValidateNow>
      </NowFrame>
    );
  if (page.mine && step.id === "send" && memo && page.mail)
    return (
      <NowFrame label={label}>
        {banner}
        <h2 className={nowHeading}>{t.page.send(page.counterpart)}</h2>
        <DealMemoMailForm
          dealId={dealId}
          memoId={memo.id}
          dealName={page.dealName}
          draft={page.mail}
          pdf={page.pdf}
          counterpart={who}
          canNoteReply={page.canNoteReply}
          canKeep={page.canKeepRecipient}
        />
      </NowFrame>
    );
  if (page.mine && step.id === "reply" && memo && reply)
    return (
      <NowFrame label={label}>
        {banner}
        <h2 className={nowHeading}>{t.page.reply(who)}</h2>
        <DealMemoReply
          dealId={dealId}
          memoId={memo.id}
          mail={reply}
          counterpart={who}
          gesture
          readSaid={page.said.read}
          noteSaid={page.said.note}
          fixSaid={page.said.fix}
        />
      </NowFrame>
    );
  const wait = waitLine(page, counts);
  return (
    <NowFrame label={label} quiet>
      {banner}
      {/* The banner already says who acts and on what. */}
      {wait && (
        <UnlessResultBanner at={MEMO_RESULT_AT}>
          <p className={nowSecondary}>{wait}</p>
        </UnlessResultBanner>
      )}
    </NowFrame>
  );
}
