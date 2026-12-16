import { IconCheck } from "nucleo-sharp-essential";

import { FriezeScroll } from "@/components/ui/frieze-scroll";
import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";

export type FriezeStep = {
  key: string;
  label: string;
  state: "done" | "current" | "todo";
  // The day it was reached (« 12/11 »), null for one to come.
  date?: string | null;
  // Its view, when each stage opens its own content (a deal's page, Sacha
  // 01/12/2026): the step is then a link.
  href?: string;
  // It waits for the viewer (a collective's Juridique, proto
  // « juridique-par-son »): its name in the selection colour, as the open
  // one's. Never set by the deals, whose frieze is unchanged.
  mine?: boolean;
  // Its name on a phone in a `fit` frieze (« Sortie » for « Prêt pour la
  // sortie »): the full name stays for the screen reader and the desktop.
  short?: string;
};

/**
 * Stages as a frieze of points (proto « Fiche d'un deal » v2, Sacha
 * 20/11/2026: « c'est pas la bonne frise »): one point per stage on a line,
 * a reached one filled with its check, the current one ringed in the
 * selection colour, each with its name and the day it was reached under it
 * (docs/VISION-UX.md rule 7). On a phone, the frieze scrolls in its own box,
 * its open point brought into view (FriezeScroll).
 * `doneLabel` is read after a reached stage (the check is not announced).
 * With links (`href`), `open` is the stage shown below: its point ringed in
 * the selection colour past a gap of the page's colour, its name in that
 * colour, never underlined (Sacha 01/12/2026), `aria-current="step"` on it.
 * `mine` on a step: its name in the selection colour too (the step that
 * waits for the viewer), its point unchanged.
 * `compact`: on a phone, the points share the width without scrolling and
 * only the open point keeps its name and date; the others are read by a
 * screen reader and named in full by the trail (audit Master et
 * Distribution du 04/12/2026, § 3.4: names cut, « Source » off screen).
 * `fit`: on a phone, the points share the width without scrolling and every
 * name stays, on two lines, its `short` form if it has one (the Juridique's
 * five points, audit du 04/12/2026, G15: « Prêt pour la sortie » was cut at
 * the edge, FriezeScroll only brings the open point into view).
 */
export function StepFrieze({
  label,
  doneLabel,
  steps,
  open,
  compact = false,
  fit = false,
}: {
  label: string;
  doneLabel: string;
  steps: readonly FriezeStep[];
  // The key of the step whose view is open (steps with `href`).
  open?: string;
  compact?: boolean;
  fit?: boolean;
}) {
  return (
    <>
    {/* Padded by the current point's 4 px ring, which the scrolling box
        would clip otherwise; the negative margin keeps the points on the
        page's edge. */}
    <ol aria-label={label} className="-m-1.5 flex overflow-x-auto p-1.5">
      {steps.map((step) => {
        const isOpen = step.href !== undefined && step.key === open;
        const marked = step.href !== undefined ? isOpen : step.state === "current";
        // Its name in the selection colour: the open one, or the viewer's.
        const blue = isOpen || Boolean(step.mine);
        const body = (
          <>
            <span
              aria-hidden
              className={cn(
                "relative z-[1] grid size-5 place-items-center rounded-full border-[1.5px] border-[color:var(--border-default)] bg-[var(--surface-page)]",
                step.state === "done" &&
                  "border-foreground bg-foreground text-background",
                step.state === "current" &&
                  "border-[color:var(--selection)] shadow-[0_0_0_4px_var(--selection-bg)]",
                isOpen &&
                  "shadow-[0_0_0_2px_var(--surface-page),0_0_0_4px_var(--selection)]",
              )}
            >
              {step.state === "done" && <IconCheck className="size-3" />}
              {step.state === "current" && (
                <span className="size-2 rounded-full bg-[var(--selection)]" />
              )}
            </span>
            <span
              className={cn(
                "pr-2 text-caption",
                compact && !isOpen && "max-sm:sr-only",
                blue
                  ? "font-semibold text-[color:var(--selection)]"
                  : step.state === "current"
                    ? "font-semibold text-foreground"
                    : "text-[color:var(--text-secondary)]",
                step.href !== undefined &&
                  !blue &&
                  "group-hover/fstep:text-foreground",
              )}
            >
              {fit && step.short ? (
                <>
                  <span aria-hidden className="sm:hidden">
                    {step.short}
                  </span>
                  <span className="max-sm:sr-only">{step.label}</span>
                </>
              ) : (
                step.label
              )}
              {step.state === "done" && (
                <span className="sr-only"> ({doneLabel})</span>
              )}
            </span>
            {step.date && (
              <span
                className={cn(
                  "text-caption text-[color:var(--text-tertiary)] tabular-nums",
                  compact && !isOpen && "max-sm:hidden",
                )}
              >
                {step.date}
              </span>
            )}
          </>
        );
        return (
          <li
            key={step.key}
            aria-current={
              marked && step.href === undefined ? "step" : undefined
            }
            className={cn(
              // Room for « Accord de principe » on two lines on a phone: the
              // names never touch (the frieze scrolls in its box).
              "relative flex min-w-24 flex-1 flex-col",
              // The last point sits on the page's right edge: the lines
              // between the others take the whole width.
              "last:flex-none",
              // The open one's name may run past its share (the last point's
              // to the left).
              compact && (isOpen ? "max-sm:min-w-fit" : "max-sm:min-w-0"),
              fit && "max-sm:min-w-0 max-sm:break-words",
              "before:absolute before:top-[9px] before:right-0 before:left-5 before:h-0.5 before:bg-[var(--border-hairline)] last:before:hidden",
              step.state === "done" && "before:bg-foreground",
              step.href === undefined && "gap-1.5",
            )}
          >
            {step.href !== undefined ? (
              <ViewLink
                href={step.href}
                aria-current={isOpen ? "step" : undefined}
                className="group/fstep flex flex-col gap-1.5 rounded-[var(--radius-sm)] pb-1.5"
              >
                {body}
              </ViewLink>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ol>
    {/* On a phone, the open point scrolled into view. */}
    <FriezeScroll />
    </>
  );
}
