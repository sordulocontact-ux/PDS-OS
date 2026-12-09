import { FactRow, FactRows } from "@/components/ui/fact-row";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type { JourneyStep } from "@/lib/ui/journey";

const t = marketingActions;

const OPEN = ["current", "waiting", "rework"];

/** `?ligne=` of a point whose lines are all closed. */
export const NO_LINE = "aucune";

/** The line a point opens on: the address's (`?ligne=`), else the viewer's
 * own open step, else the first open one, else none (all at rest). */
export function openLine(
  steps: JourneyStep[],
  asked: unknown,
): string | null {
  const key = Array.isArray(asked) ? asked[0] : asked;
  if (key === NO_LINE) return null;
  if (typeof key === "string" && steps.some((s) => s.key === key)) return key;
  const open = steps.filter((s) => OPEN.includes(s.status));
  return (open.find((s) => s.actor?.viewer) ?? open[0])?.key ?? null;
}

/** Where a step stands, in a few words on its line. */
function lineText(step: JourneyStep, steps: JourneyStep[]) {
  if (step.status === "done") return step.summary ?? t.stepLines.done;
  if (step.actor?.viewer)
    return (
      <span className="text-[color:var(--selection)]">{t.stepLines.mine}</span>
    );
  if (step.actor && OPEN.includes(step.status))
    return t.stepLines.someone(step.actor.name, step.actor.todo);
  // A locked step's prerequisites still to do are its `external`, each with
  // its words (lib/ui/journey-prereqs.ts, linkLockedSteps).
  const waits = step.external?.find((p) => !p.done);
  if (waits) return t.stepLines.after(waits.label);
  const before = steps.find((s) => step.prereq.includes(s.key));
  return before ? t.stepLines.after(before.title) : t.stepLines.later;
}

/**
 * The production steps of a point (Tournage: réalisation, lieux, feuille
 * de service, contrôle, tournage, rushes; Montage: versions, contrôle des
 * exports, livraison), one line each (audit du parcours Marketing,
 * 04/12/2026, lot 3; ref. « Agent Trail »): at rest a line of text, where
 * it stands and who acts; the open one in place with its whole step
 * (`children`), the viewer's open by default. Each line is a link to its
 * address (`?etape=…&ligne=…`), the open one's closes it.
 */
export function ProductionLines({
  steps,
  open,
  hrefOf,
  closeHref,
  children,
}: {
  steps: JourneyStep[];
  open: string | null;
  hrefOf: (key: string) => string;
  closeHref: string;
  children: React.ReactNode;
}) {
  return (
    <FactRows className="overflow-visible [&>*:first-child]:rounded-t-xl [&>*:last-child]:rounded-b-xl">
      {steps.map((step) =>
        step.key !== open ? (
          <FactRow
            key={step.key}
            label={step.title}
            value={lineText(step, steps)}
            href={hrefOf(step.key)}
            hrefLabel={t.stepLines.open(step.title)}
            keepScroll
          />
        ) : (
          <div
            key={step.key}
            id={step.key}
            className="flex scroll-mt-24 flex-col border-b border-[color:var(--border-hairline)] bg-[var(--surface-sunken)] last:border-b-0"
          >
            <FactRow
              label={step.title}
              value={lineText(step, steps)}
              href={closeHref}
              hrefLabel={t.stepLines.close(step.title)}
              current
              keepScroll
            />
            <div className="flex min-w-0 flex-col gap-3 px-3.5 pt-1 pb-4">
              {children}
            </div>
          </div>
        ),
      )}
    </FactRows>
  );
}
