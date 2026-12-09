import { CallFacts } from "@/components/calls/call-facts";
import { MeetingFacts } from "@/components/calls/meeting/meeting-facts";
import { MeetingSummaryBlock } from "@/components/calls/meeting/meeting-summary-block";
import { MeetingSummaryFor } from "@/components/calls/meeting/meeting-summary-for";
import { CancelExchangeButton } from "@/components/calls/prep/cancel-exchange-button";
import { ContinueWithoutReportButton } from "@/components/calls/prep/continue-without-report-button";
import { PlannedCallInPlace } from "@/components/calls/prep/planned-call-in-place";
import { buttonVariants } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { summaryDraft, summaryHasContent } from "@/lib/calls/meeting/draft";
import { loadCallSummaries, loadMeeting } from "@/lib/calls/meeting/queries";
import { callWhen } from "@/lib/calls/prep/dates";
import { strategyJourney } from "@/lib/i18n/fr/strategy-journey";
import { startStrategyDirect } from "@/lib/strategy/actions/add-line";
import type { StrategyModel } from "@/lib/strategy/dimension-model";
import { strategyMeetingLines } from "@/lib/strategy/meeting-lines";
import type { StrategyCallInfo } from "@/lib/strategy/step-sources";

const fr = { strategyJourney };

/**
 * The strategy exchange in « Démarrer la stratégie », once prepared (proto
 * prepGate « strat », then summaryBlock): the planned call, recorded and
 * processed in the card (PlannedCallInPlace, « Annuler l'échange » beside,
 * « Continuer sans le compte rendu » when its processing fails), then — once recorded, transcribed and filed by PO —
 * the summary to the participants above « Départ : Échange stratégique du
 * … · Lire le compte rendu », when everything said is settled in « Les 8
 * dimensions ».
 */
export async function StrategyExchange({
  projectId,
  call,
  model,
  canEdit,
  ownerName,
  validatorNames,
  mePersonId,
  open = false,
}: {
  projectId: string;
  call: StrategyCallInfo;
  model: StrategyModel;
  canEdit: boolean;
  ownerName: string | null;
  validatorNames: string;
  mePersonId: string | null;
  // The Stratégie still written by its owner: « Passer » and « Ouvrir le
  // Brief de sortie » lead to it once the exchange is held (04/12/2026).
  open?: boolean;
}) {
  const t = fr.strategyJourney.start;
  const departure = (
    <CallFacts
      facts={[
        {
          label: t.departure,
          value: t.departureCall(callWhen(call.occurredAt)),
        },
      ]}
    />
  );

  if (!call.reported) {
    const inPlace = (
      <PlannedCallInPlace
        callId={call.callId}
        noun="exchange"
        waiting={
          canEdit
            ? null
            : {
                name: ownerName ?? "—",
                what: fr.strategyJourney.todo.hold.toLowerCase(),
              }
        }
        // Never a dead end (Sacha 04/12/2026): planned, it can be cancelled
        // to start directly; failed, the Stratégie goes on to its Brief de
        // sortie, empty of what the exchange would have pre-filled.
        beside={
          <CancelExchangeButton
            callId={call.callId}
            noun="exchange"
            when={callWhen(call.occurredAt)}
          />
        }
        fallback={
          <ContinueWithoutReportButton
            go={startStrategyDirect.bind(null, projectId)}
            href={routes.projectMarketingStrategy(projectId, "brief")}
          />
        }
      />
    );
    // The planned call already says when: no « Départ » before it.
    if (!call.recorded) return inPlace;
    return (
      <div className="flex flex-col gap-5">
        {departure}
        {inPlace}
      </div>
    );
  }

  const [base, summaries] = await Promise.all([
    loadMeeting(call.callId, { name: t.meetingName, noun: "exchange" }),
    loadCallSummaries(call.callId),
  ]);
  if (!base) return departure;
  const lines = strategyMeetingLines(
    model,
    routes.projectCall(projectId, call.callId),
  );
  const meeting = {
    ...base,
    lines: [
      ...lines,
      // What follows, said by code: the direction and the creative
      // directors asked (proto: « … auprès de Claire Morel »).
      {
        id: "next-brief",
        topic: null,
        kind: "action" as const,
        who: null,
        due: null,
        text: t.summaryNext(validatorNames),
        became: null,
        quote: null,
        state: { kind: "confirmed" as const, by: ownerName ?? "—" },
      },
    ],
  };
  // Only when something said can be given (Sacha 04/12/2026: a mail never
  // announces a content it does not have).
  const settled =
    lines.every((l) => l.state.kind !== "pending") && summaryHasContent(lines);
  const recipients = meeting.participants.filter(
    (p) => p.key !== `m:${mePersonId}`,
  );
  const briefHref =
    canEdit && open
      ? routes.projectMarketingStrategy(projectId, "brief")
      : null;
  return (
    <div className="flex flex-col gap-5">
      {canEdit ? (
        settled || summaries.length > 0 ? (
          <MeetingSummaryBlock
            callId={call.callId}
            draft={summaryDraft(meeting, ownerName)}
            recipients={recipients}
            versions={summaries}
            canSend
            ownerName={ownerName}
            skipHref={briefHref ?? undefined}
          />
        ) : (
          briefHref && (
            <ViewLink
              href={briefHref}
              className={buttonVariants({ className: "self-start" })}
            >
              {t.toBrief}
            </ViewLink>
          )
        )
      ) : (
        summaries.length > 0 && (
          <MeetingSummaryFor
            summary={summaries[0] ?? null}
            callId={call.callId}
          />
        )
      )}
      <MeetingFacts meeting={meeting} />
    </div>
  );
}
