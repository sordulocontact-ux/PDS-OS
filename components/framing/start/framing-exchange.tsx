import { CallFacts } from "@/components/calls/call-facts";
import { MeetingSummaryBlock } from "@/components/calls/meeting/meeting-summary-block";
import { MeetingSummaryFor } from "@/components/calls/meeting/meeting-summary-for";
import { PlannedCallInPlace } from "@/components/calls/prep/planned-call-in-place";
import { buttonVariants } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { CancelExchangeButton } from "@/components/calls/prep/cancel-exchange-button";
import { ContinueWithoutReportButton } from "@/components/calls/prep/continue-without-report-button";
import { summaryDraft, summaryHasContent } from "@/lib/calls/meeting/draft";
import { loadCallSummaries, loadMeeting } from "@/lib/calls/meeting/queries";
import type { MeetingLine } from "@/lib/calls/meeting/types";
import { callWhen } from "@/lib/calls/prep/dates";
import type { FramingAssessment } from "@/lib/framing/assess";
import { startFramingWithPo } from "@/lib/framing/actions/start";
import type { FramingCallInfo } from "@/lib/framing/journey-context";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";

const fr = { framingIntel, framingJourney };

/**
 * What PO filed from the framing exchange, as meeting lines (one per
 * information said, under its dimension): the state is the Cadrage's —
 * confirmed (the Brief sent), still to confirm, or set aside. The budget stays internal (never in the participants' summary).
 */
function framingLines(
  assessment: FramingAssessment,
  callId: string,
): MeetingLine[] {
  const t = fr.framingIntel;
  return assessment.dimensions.flatMap((d) =>
    d.questions.flatMap((q): MeetingLine[] => {
      const p = q.provenance;
      if (p?.kind !== "call" || p.callId !== callId || !q.display) return [];
      const by = q.confirmed?.by ?? "—";
      return [
        {
          id: q.key,
          topic: t.dimensions[d.dimension],
          kind: null,
          who: null,
          due: null,
          text: `${t.questions[q.key].label} : ${q.display}`,
          became: null,
          quote: p.quote,
          state: q.dismissed
            ? { kind: "discarded", by }
            : q.status === "known"
              ? { kind: "confirmed", by }
              : { kind: "pending" },
          internal: d.dimension === "budget",
        },
      ];
    }),
  );
}

/**
 * The framing exchange in « Démarrer le cadrage », once prepared (proto
 * prepGate « frame », then summaryBlock): the planned call, recorded and
 * processed in the card (PlannedCallInPlace, « Annuler l'échange » beside),
 * with « Départ · Échange de cadrage du … » once recorded; once filed by
 * PO, that line and, when everything said is settled by the Brief, the
 * summary to the participants.
 */
export async function FramingExchange({
  projectId,
  call,
  assessment,
  canEdit,
  ownerName,
  validatorName,
  mePersonId,
  briefHref = null,
}: {
  projectId: string;
  call: FramingCallInfo;
  assessment: FramingAssessment;
  canEdit: boolean;
  ownerName: string | null;
  validatorName: string | null;
  mePersonId: string | null;
  // The Brief while its author writes it: where « Passer » and « Ouvrir le
  // Brief » lead once the exchange is held (never a dead end, 04/12/2026).
  briefHref?: string | null;
}) {
  const t = fr.framingJourney.start;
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
        goal={call.goal}
        waiting={
          canEdit
            ? null
            : {
                name: ownerName ?? "—",
                what: fr.framingJourney.todo.hold.toLowerCase(),
              }
        }
        beside={
          <CancelExchangeButton
            callId={call.callId}
            noun="exchange"
            when={callWhen(call.occurredAt)}
          />
        }
        // Without the report, the Cadrage goes on directly: its Brief opens,
        // empty of what the exchange would have pre-filled.
        fallback={
          <ContinueWithoutReportButton
            go={startFramingWithPo.bind(null, projectId)}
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
  const lines = framingLines(assessment, call.callId);
  const meeting = {
    ...base,
    lines: [
      ...lines,
      // What follows the Cadrage, said by code (proto: « Le Brief de
      // cadrage part en validation auprès de … »).
      {
        id: "next-brief",
        topic: null,
        kind: "action" as const,
        who: validatorName,
        due: null,
        text: t.summaryNext,
        became: null,
        quote: null,
        state: { kind: "confirmed" as const, by: ownerName ?? "—" },
      },
    ],
  };
  // Offered once the Brief settled what was said, and only when something
  // of it can be given: a mail never announces a content it does not have
  // (Sacha 04/12/2026).
  const settled =
    lines.every((l) => l.state.kind !== "pending") && summaryHasContent(lines);
  const recipients = meeting.participants.filter(
    (p) => p.key !== `m:${mePersonId}`,
  );
  // Held, the step is done: « Départ · Échange de cadrage du … » alone
  // (proto « cadrage-simple.html », 04/12/2026); what was said is in the
  // Brief, pre-filled, each value with its words — the meeting's lines are
  // not repeated here. The summary to the participants stays, once the
  // Brief has settled what was said.
  const offered = settled || summaries.length > 0;
  return (
    <div className="flex flex-col gap-5">
      {departure}
      {canEdit ? (
        offered ? (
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
        <MeetingSummaryFor
          summary={summaries[0] ?? null}
          callId={call.callId}
        />
      )}
    </div>
  );
}
