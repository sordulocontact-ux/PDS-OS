import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { DealInfoButton } from "@/components/deals/deal-info-button";
import { DealPhoto } from "@/components/deals/deal-photo";
import type { ContractStep } from "@/components/deals/deal-contract-now";
import type { MemoStep } from "@/components/deals/deal-memo-now";
import { DealStageMenu } from "@/components/deals/deal-stage-menu";
import { DealStageBadge } from "@/components/deals/deal-stage-badge";
import {
  DealTodoView,
  type DealNowData,
} from "@/components/deals/deal-todo-view";
import type { DealViewData } from "@/components/deals/deal-view-sections";
import { NewDealButton } from "@/components/deals/new-deal-button";
import { SectionFrame } from "@/components/shell/section-frame";
import { can } from "@/lib/auth/access";
import {
  dealMailSetup,
  loadDealLoop,
  memoReplyTo,
} from "@/lib/deals/memo-mail-queries";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { loadContractAbsentTerms } from "@/lib/deals/absent-terms-queries";
import { loadParticipationStep } from "@/lib/deals/participation-contract";
import { loadDealContract, loadDealMemos } from "@/lib/deals/memo-queries";
import { loadContractPage } from "@/lib/contracts/page-data";
import { findContract } from "@/lib/contracts/queries";
import { dealContractDefaults } from "@/lib/deals/contract-defaults";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { formatSlot } from "@/lib/calls/format";
import {
  loadDealCallProposals,
  loadDealCalls,
  nextDealCall,
} from "@/lib/deals/call-queries";
import { loadDealContacts } from "@/lib/deals/contact-queries";
import { loadDealNegotiationCall } from "@/lib/deals/negotiation-call";
import { loadNewDealOptions } from "@/lib/deals/new-deal-options";
import { dealName } from "@/lib/deals/names";
import { dealHeadOf } from "@/lib/deals/page-head";
import {
  callFormFor,
  countDealMemos,
  negotiatorsFor,
} from "@/lib/deals/page-data";
import { loadMemoPage } from "@/lib/deals/page-memo";
import { loadDeal, loadDealEvents } from "@/lib/deals/queries";
import { loadObjectiveStep } from "@/lib/deals/objective-queries";
import {
  currentStageOf,
  STAGE_PARAM,
  stageOfParam,
  stageTimeOf,
  viewedStageOf,
  worksOfView,
} from "@/lib/deals/stage-views";
import { loadDealTerms } from "@/lib/deals/term-queries";
import type { Access } from "@/lib/auth/access";
import type { Deal, DealEvent, MovableDealStage } from "@/lib/deals/types";
import { deals as t } from "@/lib/i18n/fr/deals";
import { shell as shellText } from "@/lib/i18n/fr/shell";

const shellNav = shellText.nav;

/** The tab's title: the deal's name (UX test of 12/11/2026: « PDS OS »
 * alone, the tab said nothing). */
export async function generateMetadata({
  params,
}: PageProps<"/app/deals/[dealId]">) {
  const { dealId } = await params;
  if (!z.uuid().safeParse(dealId).success) return { title: t.title };
  const deal = await loadDeal(await requireApproved(), dealId);
  return { title: deal ? `${dealName(deal)} · ${t.title}` : t.title };
}

/**
 * A deal's page (BIZ 4), its stage beside its name (Ibé 18/11/2026: « il
 * faut faire comme si la personne en face ne réfléchissait pas »), one stage
 * at a time (Sacha 01/12/2026): the frieze's stages are links, `?etape=…`
 * opens a stage's view, none the stage in progress (DealTodoView). The
 * stage in progress named in the address is the page itself: redirected,
 * so that the page follows the deal once a gesture moves it on.
 * « Informations » beside the title (DealInfoButton): its facts, people and
 * calls the view does not show (Sacha 23/11/2026). Not found for whoever may
 * not read it.
 */
export default async function DealPage({
  params,
  searchParams,
}: PageProps<"/app/deals/[dealId]">) {
  const [{ dealId }, query] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(dealId).success) notFound();
  const access = await requireApproved();
  const deal = await loadDeal(access, dealId);
  if (!deal) notFound();
  const asked = stageOfParam(query[STAGE_PARAM]);
  if (asked && asked === currentStageOf(deal)) redirect(routes.deal(deal.id));
  const view = viewedStageOf(deal, query[STAGE_PARAM]);
  // « Maintenant »: the stage in progress (an abandoned deal says it is
  // final there).
  const inProgress = view === null || stageTimeOf(deal, view) === "current";
  // The terms with their passages: the negotiation's view, an abandoned
  // deal read whole; PO's proposals of a term there, of the next action in
  // « Informations » (DealRappel).
  const termsShown = view === null || view === "negotiation";
  const none = Promise.resolve([]);
  const [
    events,
    terms,
    negotiators,
    calls,
    proposals,
    sources,
    contacts,
    memoPage,
  ] = await Promise.all([
    loadDealEvents(deal.id),
    loadDealTerms(deal.id, deal.kind),
    negotiatorsFor(deal.canAssign),
    loadDealCalls(deal.id),
    // Every view: « Informations » carries the « Rappel » and its proposal.
    loadDealCallProposals(deal.id, deal.kind),
    termsShown ? loadDealCallProposals(deal.id, deal.kind, "applied") : none,
    loadDealContacts(deal.id),
    // The memo PDS writes, its step (« Maintenant ») and its document.
    loadMemoPage(access, deal),
  ]);
  const head = dealHeadOf(deal);
  return (
    <SectionFrame
      list={false}
      parent={{ label: shellNav.deals, href: routes.deals }}
      switcher={{ kind: "deal", id: deal.id }}
      title={head.title}
      description={head.line ?? undefined}
      leading={<DealPhoto deal={deal} size="lg" />}
      badge={<DealStageBadge deal={deal} size="md" />}
      action={
        <div className="flex items-center gap-2">
          <DealInfoButton
            deal={deal}
            negotiators={negotiators}
            contacts={contacts}
            calls={calls}
            proposals={proposals}
            shown={worksOfView(view)}
          />
          {deal.canWrite && deal.stage !== "abandoned" && (
            <DealStageMenu deal={deal} name={dealName(deal)} />
          )}
        </div>
      }
    >
      <div className="flex min-w-0 flex-col gap-[var(--section-gap)]">
        <DealTodo
          access={access}
          deal={deal}
          view={view}
          inProgress={inProgress}
          events={events}
          base={{
            terms,
            negotiators,
            calls,
            proposals,
            sources,
            contacts,
            memoPage,
          }}
        />
      </div>
    </SectionFrame>
  );
}

/** The stage's view, with what only it needs: « Maintenant » on the stage in
 * progress (the call form, the deal memo's and the contract's steps, a new
 * deal after an abandoned one), the call form where the calls are, the
 * objective where it is read. */
async function DealTodo({
  access,
  deal,
  view,
  inProgress,
  events,
  base,
}: {
  access: Access;
  deal: Deal;
  view: MovableDealStage | null;
  inProgress: boolean;
  events: DealEvent[];
  base: Pick<
    DealViewData,
    | "terms"
    | "negotiators"
    | "calls"
    | "proposals"
    | "sources"
    | "contacts"
    | "memoPage"
  >;
}) {
  const { terms, calls } = base;
  // A memo received from a label or a brand (the memo PDS writes has its
  // own « Maintenant », DealMemoCircuitNow): negotiating, or the accord
  // validated, whoever writes the deal sees its step (DealMemoNow).
  const memoTime =
    !base.memoPage &&
    inProgress &&
    ((deal.canWrite &&
      (deal.stage === "negotiation" ||
        (deal.stage === "agreement" &&
          deal.agreementStatus === "validated"))) ||
      // The direction decides an accord on its memo, read first.
      deal.canDecide);
  // Contracting, whoever reads the deal and its contract sees the contract's
  // step: who it waits for, when not their own (Sacha 23/11/2026).
  const contractTime = inProgress && deal.stage === "contracting";
  // « Caler le call » / « Préparer un call »: in « Maintenant », or on the
  // calls' section.
  const callFormShown = inProgress || view === "call_planned";
  // A stage to come reads a memo received early.
  const memoAhead =
    !base.memoPage &&
    view === "agreement" &&
    stageTimeOf(deal, view) === "future";
  const [
    callForm,
    negotiationCall,
    memos,
    loop,
    contract,
    memoCount,
    objective,
  ] = await Promise.all([
    callFormShown
      ? callFormFor(deal, terms, access.personId)
      : Promise.resolve(null),
    inProgress ? loadDealNegotiationCall(deal, terms) : Promise.resolve(null),
    memoTime ? loadDealMemos(deal.id, deal.kind, true) : Promise.resolve([]),
    memoTime ? loadDealLoop(deal.id) : Promise.resolve([]),
    contractTime ? loadDealContract(deal.id) : Promise.resolve(null),
    memoAhead ? countDealMemos(deal.id) : Promise.resolve(0),
    // The negotiation objective (music deals): in « Maintenant » before the
    // call, read in its views, an abandoned deal read whole.
    inProgress || worksOfView(view).includes("objective")
      ? loadObjectiveStep(access, deal)
      : Promise.resolve(null),
  ]);
  const data: DealViewData = {
    access,
    deal,
    ...base,
    callForm,
    objective,
  };
  if (!inProgress)
    return (
      <DealTodoView
        data={data}
        events={events}
        view={view}
        now={null}
        hasMemo={memoCount > 0}
      />
    );
  // Its circuit, the same as on its page in Contrats, once its document is
  // there (generated, or a PDF deposited).
  const detail =
    contract?.visible && contractTime ? await findContract(contract.id) : null;
  const circuit = detail
    ? { contract: detail, data: await loadContractPage(detail, access) }
    : null;
  // What it leaves out of the deal, said until it leaves for signature.
  const absentTerms =
    circuit && ["draft", "in_review", "approved"].includes(detail!.status)
      ? await loadContractAbsentTerms(deal, circuit.contract.id)
      : [];
  // A participation's contract, as its project's Juridique knows it, for
  // whoever reads the deal: its owner prepares it from here, the others see
  // who it waits for (Sacha 24/11/2026).
  const participation =
    contractTime && !circuit && deal.participationId
      ? ((await loadParticipationStep(deal, access).catch(() => null)) ??
        "unread")
      : null;
  const contractStep: ContractStep | null =
    contractTime && !circuit && (participation || deal.canWrite)
      ? {
          participation,
          create:
            !deal.participationId && can(access, "manage_contracts")
              ? dealContractDefaults(deal, access.organizationId)
              : null,
        }
      : null;
  const latest = memos[0] ?? null;
  const mail = dealMailSetup(deal.id);
  // No memo to decide on: the direction keeps the accord's recap.
  const memoStep: MemoStep | null =
    memoTime && !(deal.canDecide && !latest)
      ? {
          stage: deal.stage === "agreement" ? "agreement" : "negotiation",
          memo: latest && {
            id: latest.id,
            open:
              latest.status === "draft" && !latest.submitted && !latest.changes,
            changes: latest.changes?.reason ?? null,
            correctionSent: latest.correction !== null,
            toSend:
              latest.status === "validated" &&
              !latest.sent &&
              deal.stage === "agreement",
            received: latest.source !== "pds",
            receivedSubject: latest.email?.subject ?? null,
            toValidate: latest.status === "draft" && !latest.changes,
            file: latest.files.find((f) => f.url) ?? null,
            pdf:
              latest.source === "pds"
                ? {
                    href: routes.dealMemoPdf(deal.id, latest.id),
                    fileName: dealMemos.pdf.file(dealName(deal), latest.number),
                  }
                : null,
            terms: latest.source === "pds" ? latest.terms : [],
            attachment:
              latest.files.length > 0
                ? latest.files.map((f) => f.name).join(", ")
                : dealMemos.pdf.file(dealName(deal), latest.number),
          },
          organizationId: access.organizationId,
          objective:
            objective?.current?.status === "validated"
              ? objective.current
              : null,
          counterpart: deal.counterpartName,
          director: can(access, "validate"),
          negotiator:
            deal.assignee && deal.assignee.id !== access.personId
              ? deal.assignee.name
              : null,
          dealName: dealName(deal),
          replyTo: await memoReplyTo(
            memos.find((m) => m.email)?.email?.from ?? null,
            deal,
          ),
          copies: loop
            .filter((e) => e.kind === "contact" && e.email)
            .flatMap((e) => (e.email ? [e.email] : [])),
          canEmail: mail.canEmail,
        }
      : null;
  // An abandoned deal: the direction opens a new one for its artist.
  const reopenOptions =
    deal.stage === "abandoned" && can(access, "validate")
      ? await loadNewDealOptions(access)
      : null;
  // The next call still to hold, its day and hour beside the next action.
  const nextCall = nextDealCall(calls);
  const now: DealNowData = {
    // The events come newest first: the last proposal of the accord.
    proposer:
      events.find((e) => e.kind === "stage" && e.toStage === "agreement")
        ?.actor ?? null,
    reopen: reopenOptions && (
      <NewDealButton
        options={reopenOptions}
        artistId={deal.artistId}
        projectId={deal.projectId}
        label={t.page.reopen}
      />
    ),
    negotiationCall,
    memoStep,
    contractStep,
    contractCircuit: circuit,
    absentTerms,
    nextCall: nextCall ? formatSlot(nextCall) : null,
  };
  return <DealTodoView data={data} events={events} view={view} now={now} />;
}
