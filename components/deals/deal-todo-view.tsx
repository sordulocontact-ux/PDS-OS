import { Fragment, type ReactNode } from "react";

import { DealCallButton } from "@/components/deals/deal-call-button";
import { ContractNow } from "@/components/contracts/now/contract-now";
import {
  DealContractNow,
  type ContractStep,
} from "@/components/deals/deal-contract-now";
import { DealMemoCircuitNow } from "@/components/deals/deal-memo-circuit-now";
import { DealMemoNow, type MemoStep } from "@/components/deals/deal-memo-now";
import { DealNow } from "@/components/deals/deal-now";
import {
  DealObjectiveNow,
  objectiveTakesNow,
} from "@/components/deals/deal-objective-now";
import { DealStageFrieze } from "@/components/deals/deal-stage-frieze";
import {
  HiddenInReview,
  TermsFlowProvider,
} from "@/components/deals/terms-flow";
import {
  DealStageLocked,
  DealViewSection,
  type DealViewData,
  type ViewTime,
} from "@/components/deals/deal-view-sections";
import { NegotiationCallButton } from "@/components/deals/negotiation-call-button";
import { NowFrame } from "@/components/shell/journey/now-card";
import {
  ResultBanner,
  StepResultProvider,
} from "@/components/shell/module/result-banner";
import type { ContractPageData } from "@/lib/contracts/page-data";
import type { ContractDetail } from "@/lib/contracts/types";
import {
  dealCallHeld,
  dealCallToHold,
  recordsDealCall,
} from "@/lib/deals/call-queries";
import type { NegotiationCallData } from "@/lib/deals/negotiation-call";
import { MEMO_RESULT_AT } from "@/lib/deals/page-memo-results";
import { termCounts, type TermProposal } from "@/lib/deals/term-groups";
import { callFirst, stageTimeOf, worksOfView } from "@/lib/deals/stage-views";
import {
  isClosedStage,
  NEGOTIATION_CALL_STAGES,
  type Deal,
  type DealEvent,
  type DealStage,
  type MovableDealStage,
} from "@/lib/deals/types";
import { deals as t } from "@/lib/i18n/fr/deals";

/** What « Maintenant » holds, only on the view of the stage in progress. */
export type DealNowData = {
  proposer: string | null;
  reopen: ReactNode;
  // « Caler le call » of the negotiator or the direction
  // (loadDealNegotiationCall).
  negotiationCall: NegotiationCallData | null;
  // The next call already planned, its day and hour.
  nextCall: string | null;
  // The deal memo's step while negotiating (DealMemoNow).
  memoStep: MemoStep | null;
  // The contract's step while contracting (DealContractNow).
  contractStep: ContractStep | null;
  // Its document there: the contract's own « Maintenant » (ContractNow), the
  // same as on its page in Contrats.
  contractCircuit: { contract: ContractDetail; data: ContractPageData } | null;
};

/**
 * A deal's page, one stage at a time (Sacha 01/12/2026, proto
 * docs/protos/deals-parcours.html: « quand on clique sur une étape, on change
 * le contenu de la page »): its stages as a frieze of links, then the view of
 * the stage opened (`view`, the one in progress by default) — only what
 * serves it (VIEW_WORKS). On the stage in progress, its « Maintenant » first
 * and its « Rappel » last; a past stage reads again; a stage to come says
 * what unlocks it. An abandoned deal: the whole deal to read. Its facts and
 * people from everywhere in « Informations » (DealInfoButton).
 */
export function DealTodoView({
  data,
  events,
  view,
  now,
  hasMemo = false,
}: {
  data: DealViewData;
  events: DealEvent[];
  // The stage shown; null for an abandoned deal.
  view: MovableDealStage | null;
  // Null when the view is not the stage in progress.
  now: DealNowData | null;
  // A deal memo came: read in the view « Accord de principe » before it.
  hasMemo?: boolean;
}) {
  const { deal } = data;
  const time: ViewTime = view ? stageTimeOf(deal, view) : "closed";
  // The reader's call to hold is « Maintenant », unless the objective is
  // (one « Maintenant » at a time: the call then stays in its section).
  const holding =
    now !== null &&
    holdsCall(deal, data) &&
    !objectiveTakesNow(nowObjective(data));
  const works = holding ? callFirst(worksOfView(view)) : worksOfView(view);
  return (
    <TermsFlowProvider>
      <DealStageFrieze deal={deal} events={events} view={view} />
      {/* The objective's gestures say their result in their own place
          (ResultBanner at="deal-objective"). The guided review of the
          terms stands alone on the page (HiddenInReview). */}
      <StepResultProvider>
        {now && (
          <HiddenInReview>
            <DealNowBlock data={data} now={now} holding={holding} />
          </HiddenInReview>
        )}
        {time === "future" && view ? (
          <>
            <DealStageLocked stage={view} />
            {/* A memo received early (by e-mail, while negotiating). */}
            {view === "agreement" && hasMemo && (
              <DealViewSection
                work="memo"
                view={view}
                time={time}
                data={data}
              />
            )}
          </>
        ) : (
          works.map((work) => {
            const section = (
              <DealViewSection
                work={work}
                view={view}
                time={time}
                data={data}
                callInNow={holding}
              />
            );
            return work === "terms" ? (
              <Fragment key={work}>{section}</Fragment>
            ) : (
              <HiddenInReview key={work}>{section}</HiddenInReview>
            );
          })
        )}
      </StepResultProvider>
    </TermsFlowProvider>
  );
}

/** The objective whose gesture « Maintenant » holds: before the accord. */
function nowObjective(data: DealViewData) {
  return (NEGOTIATION_CALL_STAGES as readonly DealStage[]).includes(
    data.deal.stage,
  )
    ? data.objective
    : null;
}

/** The reader records the deal's call still to hold: it is « Maintenant »
 * (DealCallsSection `now`), before the deal memo (proto « Parcours d'un
 * deal »: the call, « Rejoindre », the objective beside it). */
function holdsCall(deal: Deal, data: DealViewData): boolean {
  if (isClosedStage(deal.stage)) return false;
  const hold = dealCallToHold(data.calls, deal.stage);
  return hold !== null && recordsDealCall(deal, hold, data.access.personId);
}

/** « Maintenant »: the negotiation objective while it is to write or to
 * decide, before the accord, in place whatever the view (a gesture never
 * leaves the page); else the stage's own gesture (DealNow), unless the
 * reader's call to hold is « Maintenant » (DealCallsSection). The direction
 * deciding an objective changed while negotiating keeps the deal memo's
 * gesture under it. */
function DealNowBlock({
  data,
  now,
  holding,
}: {
  data: DealViewData;
  now: DealNowData;
  holding: boolean;
}) {
  const { deal, terms, calls, callForm } = data;
  const objective = nowObjective(data);
  const objectiveNow = objectiveTakesNow(objective);
  // The memo PDS writes has its own « Maintenant » until the contract
  // (proto « Parcours d'un deal » v5); the contract keeps the deal's for
  // whoever prepares it. The others read who prepares it, until there is a
  // document (its circuit then says who acts) — a participation's contract
  // says it itself, step by step (DealParticipationNow).
  const memoStep = data.memoPage?.step;
  const othersContract =
    memoStep?.id === "ctr" &&
    !data.memoPage?.mine &&
    !now.contractCircuit &&
    !deal.participationId;
  const circuit =
    !holding &&
    data.memoPage &&
    memoStep &&
    (memoStep.id !== "ctr" || othersContract)
      ? data.memoPage
      : null;
  return (
    <>
      {objective && <DealObjectiveNow dealId={deal.id} step={objective} />}
      {circuit && (
        <DealMemoCircuitNow
          dealId={deal.id}
          page={circuit}
          counts={termsCountsOf(data)}
          written={terms
            .filter((term) => term.state !== "to_define")
            .map((term) => term.key)}
          objective={
            data.objective?.current?.status === "validated"
              ? data.objective.current
              : null
          }
        />
      )}
      {/* After the memo's last gesture (the accord confirmed): its result
          above the contract's step. */}
      {!circuit && data.memoPage && <ResultBanner at={MEMO_RESULT_AT} />}
      {!holding && !circuit && (!objectiveNow || now.memoStep) && (
        <DealNow
          deal={deal}
          terms={terms}
          proposer={now.proposer}
          reopen={now.reopen}
          lead={
            callForm && <DealCallButton data={callForm} variant="default" />
          }
          planCall={
            now.negotiationCall && (
              <NegotiationCallButton data={now.negotiationCall} />
            )
          }
          nextCall={now.nextCall}
          callHeld={dealCallHeld(calls)}
          memoNow={
            now.memoStep && <DealMemoNow dealId={deal.id} step={now.memoStep} />
          }
          contractNow={
            now.contractCircuit ? (
              <ContractNow
                contract={now.contractCircuit.contract}
                data={now.contractCircuit.data}
              />
            ) : (
              now.contractStep && (
                <NowFrame label={t.page.now}>
                  <DealContractNow dealId={deal.id} step={now.contractStep} />
                </NowFrame>
              )
            )
          }
        />
      )}
    </>
  );
}

/** The terms of the section « Négociation » by group: PO's readings no one
 * checked yet (one a term), the agreed ones, the empty ones. */
function termsCountsOf(data: DealViewData) {
  return termCounts(
    data.terms,
    data.proposals.filter((p): p is TermProposal => p.kind === "term"),
  );
}
