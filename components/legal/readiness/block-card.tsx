import { ContractWaiverButtons } from "@/components/legal/participations/waiver-actions";
import { WaiverButton } from "@/components/legal/readiness/readiness-gestures";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ViewLink } from "@/components/ui/view-link";
import { legalReadiness } from "@/lib/i18n/fr/legal-readiness";
import type { ReadinessControl } from "@/lib/legal/readiness/controls";
import { cn } from "@/lib/utils";

import { controlLine } from "./control-text";

const fr = { legalReadiness };
const t = fr.legalReadiness;

/**
 * What blocks the release, one line each (proto validé le 07/12/2026; in
 * lines like the rest of the Juridique since 17/12/2026, Sacha): what
 * it is, its source behind the ⓘ, whom it waits for (« À vous · … » in
 * blue), then « Corriger dans … » (or « Ouvrir … » for someone else's) and,
 * for the direction, « Accorder une dérogation » in outline.
 */
export function BlockCard({
  projectId,
  control: c,
  viewer,
  canDecide,
}: {
  projectId: string;
  control: ReadinessControl;
  viewer: string | null;
  canDecide: boolean;
}) {
  const line = controlLine(c, viewer);
  return (
    <li className="grid min-w-0 gap-x-6 gap-y-2 px-4 py-3 @2xl:grid-cols-[minmax(12rem,18rem)_1fr]">
      <span className="flex min-h-[1.875rem] min-w-0 items-center gap-1 font-medium break-words">
        {c.label}
        <FactSourceHint label={t.source(c.source, null)} />
      </span>
      <span className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <span
          className={cn(
            "min-w-0",
            line.mine
              ? "font-medium text-[color:var(--selection)]"
              : "text-[color:var(--text-secondary)]",
          )}
        >
          {line.text}
        </span>
        {(c.href ||
          c.gaps ||
          (canDecide && c.status === "open" && !c.final)) && (
          <span className="flex flex-wrap gap-2">
            {c.href && (
              <ViewLink
                href={c.href}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ButtonRoll>
                  {line.mine || !c.responsible
                    ? t.fixIn(c.source)
                    : t.openIn(c.source)}
                </ButtonRoll>
              </ViewLink>
            )}
            {c.gaps && (
              <ContractWaiverButtons projectId={projectId} gaps={c.gaps} />
            )}
            {canDecide && c.status === "open" && !c.final && !c.gaps && (
              <WaiverButton
                projectId={projectId}
                controlKey={c.key}
                label={c.label}
              />
            )}
          </span>
        )}
      </span>
    </li>
  );
}
