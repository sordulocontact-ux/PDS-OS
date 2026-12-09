import { IconChevronRight } from "nucleo-sharp-essential";

import { callState } from "@/components/calls/call-badges";
import { JoinCallLink } from "@/components/calls/join-call-link";
import { DealCallMenu } from "@/components/deals/deal-call-menu";
import { EmptyNote } from "@/components/shell/empty-state";
import { documentCardClass } from "@/components/ui/document-card-classes";
import { DateTile } from "@/components/ui/date-tile";
import { Fold } from "@/components/ui/fold";
import { MarkedText } from "@/components/ui/marked-text";
import { StatusBadge } from "@/components/ui/status-badge";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { formatTime, isUpcoming } from "@/lib/calls/format";
import type { DealCall } from "@/lib/deals/call-queries";
import { isClosedStage, type Deal } from "@/lib/deals/types";
import { dealCalls } from "@/lib/i18n/fr/deal-calls";
import { cn } from "@/lib/utils";
import { formatDay } from "@/lib/utils/day";

const fr = { dealCalls };

/**
 * One call of a deal as a card (Sacha 21/11/2026): its day as a calendar
 * leaf (DateTile, strong for one to come), its name, its hours, its state;
 * the whole card opens its page in Calls. Its report's summary folds under
 * it, closed at first (Sacha 24/11/2026). A call to come with its video
 * link has « Rejoindre » (Sacha 01/12/2026); it is recorded in place in
 * « Calls » (DealCallsSection). In « Calls » and in « Informations ».
 */
export function DealCallCard({
  call,
  now,
  movable = false,
}: {
  call: DealCall;
  now: Date;
  // « ⋯ » › « Modifier le call » (DealCallMenu).
  movable?: boolean;
}) {
  const upcoming = isUpcoming(call, now);
  const state = callState(call.status, { upcoming, closed: call.closed });
  const hours = call.endsAt
    ? `${formatTime(call.occurredAt)} – ${formatTime(call.endsAt)}`
    : formatTime(call.occurredAt);
  return (
    <div
      className={cn(
        documentCardClass,
        "relative gap-3 p-3 transition-colors has-[a:hover]:bg-[var(--control-bg-hover)]",
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <DateTile iso={call.occurredAt} ahead={upcoming} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          {/* The whole card opens the call; its « ⋯ » stays above the link. */}
          <ViewLink
            href={routes.call(call.id)}
            className="font-semibold break-words after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:rounded-xl after:focus-visible:ring-3 after:focus-visible:ring-ring/50"
          >
            {call.title}
          </ViewLink>
          <span className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)] tabular-nums">
            <span className="sr-only">{formatDay(call.occurredAt)}, </span>
            {hours}
          </span>
        </span>
        {upcoming && call.meetingUrl && (
          // Above the card's stretched link.
          <span className="relative z-10 flex shrink-0 items-center gap-2 max-sm:order-last max-sm:basis-full">
            <JoinCallLink url={call.meetingUrl} title={call.title} size="sm" />
          </span>
        )}
        <StatusBadge tone={state.tone} size="sm">
          {state.label}
        </StatusBadge>
        {movable && <DealCallMenu call={call} />}
        <IconChevronRight
          aria-hidden
          className="size-4 shrink-0 text-[color:var(--text-tertiary)]"
        />
      </div>
      {/* Its report's summary, closed at first, above the card's link. */}
      {call.summary && (
        <Fold
          summary={fr.dealCalls.summary}
          className="relative z-10 border-t border-[color:var(--border-hairline)] pt-3"
        >
          <div className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]">
            <MarkedText text={call.summary} />
          </div>
        </Fold>
      )}
    </div>
  );
}

/**
 * The calls of a deal (BIZ 6), the latest first, as an agenda (Sacha
 * 21/11/2026, in place of the frieze of the 20th: « moche »): one
 * DealCallCard a call.
 */
export function DealCalls({
  calls,
  movable = () => false,
}: {
  calls: DealCall[];
  // Whether the reader may move this call (dealCallMovable).
  movable?: (call: DealCall) => boolean;
}) {
  if (calls.length === 0) return <EmptyNote>{fr.dealCalls.empty}</EmptyNote>;
  const now = new Date();
  return (
    <ul className="flex flex-col gap-2">
      {calls.map((call) => (
        <li key={call.id}>
          <DealCallCard call={call} now={now} movable={movable(call)} />
        </li>
      ))}
    </ul>
  );
}

/** Whether the reader may move a deal's call (reschedule_call decides
 * again): whoever writes the deal, its project's owner, or whoever planned
 * it, while the deal is open; never once something is recorded. */
export function dealCallMovable(
  deal: Deal,
  me: string | null,
): (call: DealCall) => boolean {
  return (call) =>
    !call.audioPath &&
    !isClosedStage(deal.stage) &&
    (deal.canWrite ||
      deal.ownsProject ||
      (me !== null && call.createdBy === me));
}
