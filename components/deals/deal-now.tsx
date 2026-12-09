import type { ReactNode } from "react";

import { DealNowActions } from "@/components/deals/deal-now-actions";
import { nowHeading, nowSecondary } from "@/components/deals/now-classes";
import { NowFrame } from "@/components/shell/journey/now-card";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { displayTermValue, termLabel } from "@/lib/deals/term-format";
import type { DealTerm } from "@/lib/deals/terms";
import { isClosedStage, type Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { myValidationTone } from "@/lib/ui/state-tones";

const fr = { deals };

const secondary = nowSecondary;
const heading = nowHeading;

/** The stage a deal moves to next, by its order. */
export const NEXT_STAGE: Partial<Record<Deal["stage"], Deal["stage"]>> = {
  to_contact: "call_planned",
  call_planned: "negotiation",
  negotiation: "agreement",
  agreement: "contracting",
  contracting: "signed",
};

/**
 * The stage the main button proposes, only when something happened that
 * makes it true (Ibé 18/11/2026: a button that only moved to the next
 * stage let a deal go from « À contacter » to « Signé » in a few clicks).
 * « À contacter »: the call is prepared (`lead`), never declared; the
 * negotiation: the accord once a term is confirmed; contracting: « Signé »
 * comes with the signed contract (20261120110101). A deal whose terms
 * already hold before its negotiation started goes straight to its accord
 * de principe — one gesture, not two (UX test of 12/11/2026).
 */
function nextStageOf(
  deal: Deal,
  terms: DealTerm[],
  callHeld: boolean,
): Deal["stage"] | null {
  const confirmed = terms.some((term) => term.state === "confirmed");
  const early = deal.stage === "to_contact" || deal.stage === "call_planned";
  if (early && confirmed) return "agreement";
  if (deal.stage === "to_contact" || deal.stage === "contracting") return null;
  // The negotiation follows a call that took place (Sacha 21/11/2026,
  // negotiation_needs_call).
  if (deal.stage === "call_planned" && !callHeld) return null;
  if (deal.stage === "negotiation" && !confirmed) return null;
  return NEXT_STAGE[deal.stage] ?? null;
}

/** The confirmed terms, recalled above the direction's decision. */
function TermsRecap({ terms }: { terms: DealTerm[] }) {
  const t = fr.deals.page;
  const confirmed = terms.filter((term) => term.state === "confirmed");
  const others = terms.filter(
    (term) => term.state !== "confirmed" && term.state !== "to_define",
  ).length;
  if (confirmed.length === 0) return <p className={secondary}>{t.recapNone}</p>;
  return (
    <div className="flex flex-col gap-2">
      <FactCards>
        {confirmed.map((term) => (
          <FactCard
            key={term.key}
            label={termLabel(term)}
            value={displayTermValue(term.format, term.value) ?? ""}
          />
        ))}
      </FactCards>
      {others > 0 && <p className={secondary}>{t.recapOthers(others)}</p>}
    </div>
  );
}

/**
 * « Maintenant » of a deal (BIZ 4), only when the reader has a gesture on
 * it: the direction decides a proposed accord de principe, its confirmed
 * terms recalled above; the negotiator moves his deal to its next stage
 * when something made it true, or plans its call — or reads that the
 * direction is warned. Nothing else: another stage and abandoning are in
 * the « ⋯ » beside the title (DealStageMenu).
 * A stopped deal says how it ended, its reason, that it is final and what
 * to do (`reopen`: « Ouvrir un nouveau deal » for whoever may). Who has no
 * gesture reads who acts. `planCall`: « Caler le call » of a music deal to
 * contact (its negotiator, the direction); `lead`: the same gesture on a
 * label or brand deal.
 */
export function DealNow({
  deal,
  terms,
  proposer = null,
  reopen,
  lead,
  planCall,
  nextCall = null,
  callHeld = false,
  memoNow,
  contractNow,
}: {
  deal: Deal;
  terms: DealTerm[];
  // Who proposed the accord (its last stage event), not whoever holds the
  // deal now: it may have changed hands since (UX test of 12/11/2026).
  proposer?: string | null;
  reopen?: ReactNode;
  lead?: ReactNode;
  // « Caler le call » of the negotiator or the direction
  // (deal.canPlanCall), and the next call already planned (its day and
  // hour).
  planCall?: ReactNode;
  // A call of the deal took place: « Négociation » may follow.
  callHeld?: boolean;
  // The negotiation's gesture: the deal memo (DealMemoNow).
  memoNow?: ReactNode;
  // The contracting's gesture: the contract (DealContractNow).
  contractNow?: ReactNode;
  nextCall?: string | null;
}) {
  const t = fr.deals.page;
  // An accord from a deal memo: the direction decides on the memo itself,
  // read first (DealMemoNow, Sacha 22/11/2026).
  if (deal.canDecide && memoNow)
    return <NowFrame label={t.now}>{memoNow}</NowFrame>;
  if (deal.canDecide)
    return (
      <NowFrame label={t.now}>
        <div>
          <StatusBadge tone={myValidationTone}>{t.toValidate}</StatusBadge>
        </div>
        <h2 className={heading}>{t.approve}</h2>
        <p className={secondary}>
          {t.decideWhy(proposer ?? deal.assignee?.name ?? t.someone)}
        </p>
        <TermsRecap terms={terms} />
        <DealNowActions deal={deal} mode="decide" next={null} />
      </NowFrame>
    );
  if (deal.stage === "abandoned")
    return (
      <NowFrame label={t.now} quiet>
        <h2 className={heading}>{t.abandonedTitle[deal.outcome ?? "other"]}</h2>
        {deal.abandonReason && (
          <p className={secondary}>{`« ${deal.abandonReason} »`}</p>
        )}
        <p className={secondary}>{t.abandonedBody}</p>
        {reopen}
      </NowFrame>
    );
  // To contact (or contacted, its call not planned yet): the call is its
  // negotiator's to plan, or the direction's (PDS MIC, Ibé 02/12/2026), one
  // « Caler le call » on his free slots. A call already planned: no
  // gesture, no frame (Sacha 21/11/2026: « cette frame ne sert à rien »),
  // the call is in its section, or in « Maintenant » for whoever records it
  // (DealCallsSection). Held while the deal is still « Contacté »: the
  // negotiator starts the negotiation, nothing to plan. The project's owner
  // reads who acts (waitLineOf).
  const next = nextStageOf(deal, terms, callHeld);
  const contactPhase =
    !next &&
    (deal.stage === "to_contact" ||
      (deal.stage === "call_planned" && !callHeld));
  if (deal.canPlanCall && planCall && contactPhase)
    return nextCall ? null : (
      <NowFrame label={t.now}>
        <h2 className={heading}>
          {deal.mine
            ? t.planCall.mine
            : t.planCall.title(deal.assignee?.name ?? null)}
        </h2>
        <div>{planCall}</div>
      </NowFrame>
    );
  // Contracting, the contract's « Maintenant » (or its participation's, in
  // its project's Juridique) for whoever reads the deal: it says itself
  // who acts (Sacha 24/11/2026: the project's owner saw nothing).
  if (deal.stage === "contracting" && contractNow) return <>{contractNow}</>;
  // Who does not write the deal: where it stands, who acts, no gesture
  // (Sacha 24/11/2026, « où en est le deal »).
  // A music deal's call is its negotiator's (or the direction's): whoever
  // else writes the deal reads who acts, never a second « Caler le call ».
  const notMyCall =
    deal.kind === "music" && contactPhase && !deal.canPlanCall && !nextCall;
  if (!deal.canWrite || notMyCall) {
    const wait = waitLineOf(deal);
    return wait ? (
      <NowFrame label={t.now} quiet>
        <p className={secondary}>{wait}</p>
      </NowFrame>
    ) : null;
  }
  if (deal.stage === "agreement" && deal.agreementStatus === "pending")
    return (
      <NowFrame label={t.now} quiet>
        <p className={secondary}>{t.waitDirection}</p>
      </NowFrame>
    );
  // Negotiating, the next stage is the deal memo shown to the direction;
  // the accord validated, it is sent back (réunion avec Ibé du 18/11/2026,
  // 20261122110101).
  if (
    memoNow &&
    (deal.stage === "negotiation" ||
      (deal.stage === "agreement" && deal.agreementStatus === "validated"))
  )
    return <NowFrame label={t.now}>{memoNow}</NowFrame>;
  // No gesture of the moment, no frame (Sacha 22/11/2026, « ça sert à
  // rien »): negotiating, the terms are right below; « Changer d'étape » and
  // « Abandonner » are in the « ⋯ » beside the title (DealStageMenu).
  const own = deal.stage === "to_contact" && !next ? lead : null;
  if (!next && !own) return null;
  return (
    <NowFrame label={t.now}>
      <h2 className={heading}>
        {deal.nextAction ??
          (next ? t.advance[next] : fr.deals.work.todo[deal.stage])}
      </h2>
      <DealNowActions deal={deal} mode="move" next={next} lead={own} />
    </NowFrame>
  );
}

/** Where a deal stands for who does not write it: who acts, to do what. */
function waitLineOf(deal: Deal): string | null {
  const t = fr.deals.page;
  if (isClosedStage(deal.stage)) return null;
  if (deal.stage === "agreement" && deal.agreementStatus === "pending")
    return t.waitDirection;
  const who = deal.assignee?.name;
  if (!who) return t.waitUnassigned;
  const todo =
    deal.stage === "agreement"
      ? t.waitTodos.sendBack
      : fr.deals.work.todo[deal.stage];
  return todo ? t.waitFor(who, todo) : null;
}
