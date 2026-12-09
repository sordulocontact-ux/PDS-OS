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
 * What blocks the release, one card each (proto validé le 07/12/2026): what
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
    <li className="flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4">
      <span className="flex min-w-0 items-center gap-1 font-semibold break-words">
        {c.label}
        <FactSourceHint label={t.source(c.source, null)} />
      </span>
      <span
        className={cn(
          "text-body-sm",
          line.mine
            ? "font-semibold text-[color:var(--selection)]"
            : "text-[color:var(--text-secondary)]",
        )}
      >
        {line.text}
      </span>
      {(c.href || (canDecide && c.status === "open" && !c.final)) && (
        <span className="mt-auto flex flex-wrap gap-2">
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
          {canDecide && c.status === "open" && !c.final && (
            <WaiverButton
              projectId={projectId}
              controlKey={c.key}
              label={c.label}
            />
          )}
        </span>
      )}
    </li>
  );
}
