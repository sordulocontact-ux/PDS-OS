import { IconLock } from "nucleo-sharp-essential";

import { EmptyState } from "@/components/shell/empty-state";
import { StepResultProvider } from "@/components/shell/module/result-banner";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import { journey } from "@/lib/i18n/fr/journey";
import {
  isLocked,
  type JourneyStep,
  LEAD_ANCHOR,
  prereqsOf,
  withModule,
} from "@/lib/ui/journey";
import type { Tone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

import { StepWaiting } from "./step-waiting";

const fr = { journey };

const t = fr.journey;

/**
 * The parts of an open step, in the order the proto shows them, each only
 * if given (docs/VISION-UX.md § 4): the reason of a return (signed), the
 * reported blockers, « À revoir après un changement », PO's box, the step's
 * content (facts, what is missing, the action), its final
 * result, the noted informations, the tools (« Signaler un blocage »,
 * « Noter une information »).
 *
 * `lead`: the viewer's gesture, given when the step's page puts it first
 * (lot 4 of Ibé's feedback: « l'action attendue en tête de page, les
 * informations secondaires repliées »), anchored (`#a-vous`, where Travail
 * opens it). No « À vous · … » line above
 * it: the gesture's own button says it, the journey marks the step « À vous »
 * (Sacha, 06 and 10/11/2026).
 */
export type StepSlots = {
  lead?: React.ReactNode;
  returned?: React.ReactNode;
  blockers?: React.ReactNode;
  review?: React.ReactNode;
  po?: React.ReactNode;
  result?: React.ReactNode;
  notes?: React.ReactNode;
  tools?: React.ReactNode;
};

/**
 * One step of the journey, on the right of the spine, without a card (proto
 * « Mise en page des modules », Sacha 10/11/2026): the page's head already
 * names it (h1 = the step's title, its why, its due date: ProjectHeader
 * `head`), so the panel holds its slots only. A step waiting for someone
 * else says it first (« En attente de … », StepWaiting) unless the page says
 * it itself, more precisely. A locked step is an empty state (what unlocks
 * it, a button to go there), its content hidden; a struck one shows its
 * content read-only (inert). What a frame
 * adds around every step goes in the slots, never in `children`: the
 * blockers reported (`blockers`, « Lever le blocage ») and the noted
 * informations (`notes`) stay usable on a locked step.
 */
export function StepPanel({
  step,
  steps,
  blockedLabel = t.blocked,
  badge,
  children,
  ...slots
}: StepSlots & {
  step: JourneyStep;
  steps: JourneyStep[];
  // A pill when the module says more than the state (Distribution:
  // « Prêt pour contrôle », « Clôturée avec réserves (3) »), first in the
  // step. The state itself has no pill: the journey already says it (Ibé,
  // 03/11/2026).
  badge?: { tone: Tone; label: string };
  // Replaces « Se débloque après : … » (Marketing: « S'ouvre après : … »);
  // the prerequisites come joined by commas (« A, B »), never « A et B
  // sont faits »: no agreement to break (audit du 29/11/2026).
  blockedLabel?: (prereqs: string) => string;
  children?: React.ReactNode;
}) {
  const locked = isLocked(step.status);
  // Struck out (a collective's abandoned title): read only, as a locked
  // step, its reason said instead of « Se débloque quand … » (audit du
  // Juridique du 29/11/2026: its form stayed active).
  const struck = step.status === "obsolete";
  const readOnly = locked || struck;
  const pending = prereqsOf(step, steps).filter((p) => !p.done);
  const missing = pending.map(withModule);
  // Where each missing prerequisite is lifted, as shortcuts.
  const links = pending.flatMap((p) => p.links ?? []);
  // A gesture the viewer has stays usable on a locked step (an invoice to
  // pay never waits for the mastering).
  const lead =
    slots.lead && !struck && (!locked || step.actor?.viewer)
      ? slots.lead
      : null;
  // Locked with something to wait for: the empty state alone, the step's
  // content hidden until it opens.
  const closed = locked && missing.length > 0;
  const waits =
    !locked && ["current", "waiting", "rework"].includes(step.status);
  return (
    <StepResultProvider>
      <section
        aria-label={step.title}
        className="group/step flex min-w-0 flex-col gap-3.5"
      >
        {badge && (
          <StatusBadge tone={badge.tone} className="self-start">
            {badge.label}
          </StatusBadge>
        )}
        {waits && <StepWaiting step={step} auto />}
        {lead && (
          <>
            <section
              id={LEAD_ANCHOR}
              aria-label={step.actor?.todo ?? t.now.mine}
              // No frame of its own (Sacha, 04/11/2026: « le fond bleu
              // non »). Well apart from what follows (« Ce que PDS OS a
              // vérifié »…, Sacha 09/11/2026).
              className="mb-4 flex scroll-mt-24 flex-col gap-3.5"
            >
              {lead}
            </section>
          </>
        )}
        {closed && (
          // A locked step is an empty state, nothing greyed out under it
          // (Sacha, 17/12/2026: « avoir des informations disable te sert
          // pas à grand-chose »): what unlocks it, the first place to go as
          // the main button, the others as secondary ones.
          <EmptyState
            icon={IconLock}
            title={blockedLabel(missing.join(", "))}
            action={
              links.length > 0 && (
                <span className="flex flex-wrap justify-center gap-2">
                  {links.map((link, i) => (
                    <ViewLink
                      key={link.href}
                      href={link.href}
                      // A long label wraps at 390 px, never wider than the
                      // page (audit du Juridique du 04/12/2026, B4).
                      className={cn(
                        buttonVariants({
                          variant: i === 0 ? "default" : "outline",
                        }),
                        "h-auto min-h-9 max-w-full shrink py-1.5 whitespace-normal",
                      )}
                    >
                      {link.label}
                    </ViewLink>
                  ))}
                </span>
              )
            }
          />
        )}
        {struck && (
          <ToneCallout tone="neutral">{step.summary ?? t.obsolete}</ToneCallout>
        )}
        {slots.returned}
        {slots.blockers}
        {slots.review}
        {slots.po}
        {children &&
          !closed &&
          (readOnly ? (
            // Readable, never actionable (VISION-UX § 4); what only repeats
            // the « Se débloque quand … » above hides there
            // (HIDDEN_IN_LOCKED_STEP).
            <div
              inert
              data-step-locked
              className="flex flex-col gap-3.5 opacity-70"
            >
              {children}
            </div>
          ) : (
            children
          ))}
        {slots.result}
        {/* The rarely used footer (notes, « Signaler un blocage » / « Noter
            une information »): well apart from the content, outside the
            inert part of a locked step (« Fait foi » stays usable), gone
            when nothing in it shows. */}
        <div className="mt-6 flex flex-col gap-3.5 [&:not(:has(:not(:empty)))]:hidden">
          {slots.notes}
          {!readOnly && slots.tools}
        </div>
      </section>
    </StepResultProvider>
  );
}
