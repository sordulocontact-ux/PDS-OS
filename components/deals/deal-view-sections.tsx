import { IconLock } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { type DealCallFormData } from "@/components/deals/deal-call-button";
import { DealCallsSection } from "@/components/deals/deal-calls-section";
import { DealContacts } from "@/components/deals/deal-contacts";
import { DealInfo } from "@/components/deals/deal-info";
import { DealMemoCircuitSection } from "@/components/deals/deal-memo-circuit-section";
import { DealMemoSections } from "@/components/deals/deal-memo-sections";
import { DealObjectiveNow } from "@/components/deals/deal-objective-now";
import { DealObjectiveSection } from "@/components/deals/deal-objective-section";
import { DealTerms } from "@/components/deals/deal-terms";
import { PageSection } from "@/components/shell/page-section";
import { sectionClass } from "@/components/shell/page-section-classes";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { Access } from "@/lib/auth/access";
import type { DealCall, DealCallProposal } from "@/lib/deals/call-queries";
import type { DealContact } from "@/lib/deals/contact-queries";
import type { ObjectiveStep } from "@/lib/deals/objective";
import type { MemoPage } from "@/lib/deals/page-memo";
import type { DealWork, StageTime } from "@/lib/deals/stage-views";
import type { DealTerm } from "@/lib/deals/terms";
import { dealCallToHold } from "@/lib/deals/call-queries";
import { type Deal, type MovableDealStage } from "@/lib/deals/types";
import { dealContacts } from "@/lib/i18n/fr/deal-contacts";
import { deals as t } from "@/lib/i18n/fr/deals";

/** Where the view stands: a stage's (past, in progress, to come), or the
 * whole of an abandoned deal (`closed`). */
export type ViewTime = StageTime | "closed";

export type DealViewData = {
  access: Access;
  deal: Deal;
  terms: DealTerm[];
  negotiators: Record<string, string> | null;
  contacts: DealContact[];
  calls: DealCall[];
  callForm: DealCallFormData | null;
  proposals: DealCallProposal[];
  // The terms PO wrote from the calls (their passages).
  sources: DealCallProposal[];
  objective: ObjectiveStep | null;
  // The memo PDS writes and its step (null: received from a label or a
  // brand, its own circuit).
  memoPage: MemoPage | null;
};

/** « Se débloque quand … », the one line of a stage still to come
 * (VISION-UX § 4: readable, nothing to do there). */
export function DealStageLocked({ stage }: { stage: MovableDealStage }) {
  const line = t.page.unlocks[stage];
  if (!line) return null;
  return (
    <ToneCallout tone="info" icon={<IconLock />}>
      {line}
    </ToneCallout>
  );
}

/**
 * One section of a deal's stage view. In the stage in progress, its gestures;
 * in a past stage, read (only what the database still allows: the contacts,
 * another call, the objective until the accord); an abandoned deal, read
 * whole. The objective is written and changed in « À contacter »: its
 * gesture is there as a section when the deal is further on (« Maintenant »
 * links to it), read only beside the call and the terms.
 */
export function DealViewSection({
  work,
  view,
  time,
  data,
  callInNow = false,
}: {
  work: DealWork;
  view: MovableDealStage | null;
  time: ViewTime;
  data: DealViewData;
  // The reader's call to hold is « Maintenant » (DealTodoView).
  callInNow?: boolean;
}): ReactNode {
  const { access, deal, terms, objective } = data;
  const s = t.page.sections;
  const current = time === "current";
  switch (work) {
    case "prep":
      return (
        <PageSection id="pour-la-negociation" title={s.prep}>
          <DealInfo deal={deal} negotiators={data.negotiators} />
        </PageSection>
      );
    case "contacts":
      // An abandoned deal read whole: no empty section.
      if (time === "closed" && data.contacts.length === 0) return null;
      return (
        <PageSection id="contacts" title={dealContacts.section}>
          <DealContacts
            dealId={deal.id}
            contacts={data.contacts}
            canWrite={deal.canWrite}
          />
        </PageSection>
      );
    case "objective": {
      if (!objective) return null;
      // On the stage in progress, « Maintenant » holds its gesture (whatever
      // the stage, before the accord); in « À contacter » once the deal is
      // further on, the gesture is here too.
      const gesture = objective.asks || objective.decides;
      if (gesture && current) return null;
      if (gesture && view === "to_contact")
        return <DealObjectiveNow dealId={deal.id} step={objective} section />;
      return (
        <DealObjectiveSection
          dealId={deal.id}
          step={objective}
          readOnly={view !== "to_contact" && time !== "closed"}
        />
      );
    }
    case "calls":
    case "hold":
      if (time === "closed" && data.calls.length === 0) return null;
      return (
        <DealCallsSection
          deal={deal}
          calls={data.calls}
          callForm={data.callForm}
          me={access.personId}
          holdOnly={work === "hold"}
          now={callInNow}
        />
      );
    case "terms": {
      // The memo PDS writes is the photo of these terms: they change only
      // while it is written (proto `recapSec`), never while the direction
      // decides on it (Sacha 01/12/2026: no « Modifier » on an object being
      // decided), and the direction reads them in « Maintenant » then.
      const step = data.memoPage?.step ?? null;
      if (current && step?.id === "memo" && data.memoPage?.mine) return null;
      const open = current && (!data.memoPage || step?.id === "recap");
      const canWrite = deal.canWrite && open;
      // Frozen in the memo shown right below: the same lines once.
      if (!open && view === "negotiation" && data.memoPage?.memo) return null;
      // Only what was negotiated to read: nothing written, no section.
      if (!canWrite && terms.every((term) => term.state === "to_define"))
        return null;
      return (
        // No title of its own: « Négociation » said the frieze's stage
        // again, above « Convenu » (Sacha 17/12/2026, too many titles).
        <section
          id="termes"
          aria-label={t.terms.title}
          className={sectionClass(false)}
        >
          <DealTerms
            dealId={deal.id}
            terms={terms}
            canWrite={canWrite}
            negotiatedByOther={!deal.mine && deal.assignee !== null}
            artist={deal.artistName ?? undefined}
            // The memo PDS writes leaves from the form, unless the reader's
            // call to hold comes first.
            send={
              canWrite &&
              step?.id === "recap" &&
              data.memoPage?.mine &&
              // A call whose report failed never holds the memo back: its
              // card keeps « Réessayer ».
              (!callInNow ||
                dealCallToHold(data.calls, deal.stage)?.status === "failed")
                ? { said: data.memoPage.said.toDirection, again: step.again }
                : null
            }
            proposals={
              current
                ? data.proposals.flatMap((p) => (p.kind === "term" ? [p] : []))
                : []
            }
            sources={data.sources.flatMap((p) =>
              p.kind === "term" ? [p] : [],
            )}
            objective={
              objective?.current?.status === "validated"
                ? objective.current
                : null
            }
          />
        </section>
      );
    }
    case "memo":
    case "loop": {
      // The direction deciding the memo reads it in « Maintenant »: never
      // the same lines again below, whatever the view.
      const deciding =
        current && data.memoPage?.step?.id === "memo" && data.memoPage.mine;
      if (deciding && !callInNow) return null;
      // In the negotiation, only the memo PDS already wrote (being decided,
      // or reopened to be changed).
      if (view === "negotiation") {
        const page = data.memoPage;
        if (!page?.memo || work !== "memo") return null;
        return (
          <DealMemoCircuitSection
            dealId={deal.id}
            page={page}
            current={current}
          />
        );
      }
      // The memo PDS writes: its document and its circuit (no loop: its
      // mail goes to the deal's contact, the negotiator in copy).
      if (data.memoPage)
        return work === "memo" ? (
          <DealMemoCircuitSection
            dealId={deal.id}
            page={data.memoPage}
            current={current}
          />
        ) : null;
      return (
        <DealMemoSections
          access={access}
          deal={deal}
          terms={terms}
          part={work}
          // The accord is behind: its memo is read, its circuit is over.
          readOnly={time === "past" || time === "future"}
          skipEmpty={time === "closed"}
        />
      );
    }
    case "contract":
      return (
        <DealMemoSections
          access={access}
          deal={deal}
          terms={terms}
          part="contract"
          skipEmpty={time === "closed"}
        />
      );
  }
}
