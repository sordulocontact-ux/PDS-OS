import { JoinCallLink } from "@/components/calls/join-call-link";
import { ContinueWithoutReportButton } from "@/components/calls/prep/continue-without-report-button";
import { CancelExchangeButton } from "@/components/calls/prep/cancel-exchange-button";
import { PlannedCallInPlace } from "@/components/calls/prep/planned-call-in-place";
import {
  DealCallButton,
  type DealCallFormData,
} from "@/components/deals/deal-call-button";
import { DealCalls, dealCallMovable } from "@/components/deals/deal-calls";
import { EditAccessProvider } from "@/components/projects/edit-access";
import { NowFrame } from "@/components/shell/journey/now-card";
import { PageSection } from "@/components/shell/page-section";
import { routes } from "@/lib/auth/redirects";
import { isUpcoming } from "@/lib/calls/format";
import { callWhen } from "@/lib/calls/prep/dates";
import { setDealStage } from "@/lib/deals/actions";
import {
  dealCallToHold,
  nextDealCall,
  recordsDealCall,
  type DealCall,
} from "@/lib/deals/call-queries";
import { isClosedStage, type Deal } from "@/lib/deals/types";
import { dealCalls } from "@/lib/i18n/fr/deal-calls";
import { deals } from "@/lib/i18n/fr/deals";

/**
 * « Calls » of a deal's stage view. While the deal is open, the call to
 * hold is recorded right here (PlannedCallInPlace: the call in one block,
 * « Rejoindre » beside « Enregistrer le call », a file as the alternative,
 * then its transcription and report), never by a detour through the call's
 * page (Sacha 01/12/2026, rule of 07/11 for every module); the other calls
 * as cards under it. Whoever does not record it reads it as a card.
 * `holdOnly`: in « Négociation » (the deal moves on by itself once the call
 * started), only that call still to record or being processed, nothing
 * once it is done. `now`: the view of the stage in progress, where the call
 * to hold is the reader's gesture: it is « Maintenant » (proto « Parcours
 * d'un deal », the call in « Maintenant » with « Rejoindre »), the other
 * calls stay in their section.
 */
export function DealCallsSection({
  deal,
  calls,
  callForm,
  me,
  holdOnly = false,
  now = false,
}: {
  deal: Deal;
  calls: DealCall[];
  callForm: DealCallFormData | null;
  me: string | null;
  holdOnly?: boolean;
  now?: boolean;
}) {
  const open = !isClosedStage(deal.stage);
  const hold = open ? dealCallToHold(calls, deal.stage) : null;
  const inPlace = hold && recordsDealCall(deal, hold, me) ? hold : null;
  if (holdOnly && !inPlace) return null;
  const others = inPlace ? calls.filter((c) => c.id !== inPlace.id) : calls;
  const held = inPlace && (
    // The recorder writes for whoever records it (is_call_owner).
    <EditAccessProvider canEdit>
      <PlannedCallInPlace
        callId={inPlace.id}
        noun="call"
        bare={now}
        // « Rejoindre » beside the video link while it is to come (Sacha
        // 16/12/2026), and « Annuler le call » at the far end of the recorder's
        // row while nothing is recorded (Sacha 04/12/2026: no dead end).
        join={
          inPlace.meetingUrl && isUpcoming(inPlace, new Date()) ? (
            <JoinCallLink url={inPlace.meetingUrl} title={inPlace.title} />
          ) : undefined
        }
        beside={
          <CancelExchangeButton
            callId={inPlace.id}
            noun="call"
            when={callWhen(inPlace.occurredAt)}
          />
        }
        // Never a dead end (Sacha 16/12/2026): a recording nobody can
        // transcribe (silent, provider down) must not hold the deal in
        // « Contacté ». Its call took place: the negotiation may start
        // (negotiation_needs_call is met), the recording stays on the call.
        fallback={
          deal.stage === "call_planned" && deal.canWrite ? (
            <ContinueWithoutReportButton
              go={setDealStage.bind(null, deal.id, "negotiation", null)}
              href={routes.deal(deal.id)}
            />
          ) : undefined
        }
      />
    </EditAccessProvider>
  );
  const list = !holdOnly && (!inPlace || others.length > 0) && (
    <DealCalls calls={others} movable={dealCallMovable(deal, me)} />
  );
  const section = (children: React.ReactNode) => (
    <PageSection
      id="calls"
      title={dealCalls.section}
      // Another call while the deal is open (createDealCall allows it).
      action={
        callForm &&
        open &&
        !holdOnly && (
          <DealCallButton
            data={callForm}
            another={nextDealCall(calls) !== null}
            inSection
          />
        )
      }
    >
      {children}
    </PageSection>
  );
  if (now && held)
    return (
      <>
        <NowFrame label={deals.page.now}>{held}</NowFrame>
        {list && section(list)}
      </>
    );
  return section(
    <div className="flex flex-col gap-6">
      {held}
      {list}
    </div>,
  );
}
