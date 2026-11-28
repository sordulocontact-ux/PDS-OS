import { LotButton } from "@/components/legal/plan/lot-button";
import { StepSection } from "@/components/shell/journey/step-section";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { Fold } from "@/components/ui/fold";
import { NameChip, NameChips } from "@/components/ui/name-chip";
import { ViewLink } from "@/components/ui/view-link";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { LaterStep, WaitGroup } from "@/lib/legal/plan/work";

const fr = { legalDemarches };

/**
 * « En attente » of the Plan d'action (PDS MIC 3, 10): the answers awaited
 * from outside, one line per kind, who and since when, « Relancer » when
 * PDS OS can e-mail them (nothing is sent on its own).
 */
export function PlanWaiting({
  projectId,
  groups,
}: {
  projectId: string;
  groups: WaitGroup[];
}) {
  const w = fr.legalDemarches.work.waiting;
  if (groups.length === 0) return null;
  return (
    <StepSection title={w.title}>
      <ul className="flex flex-col divide-y divide-[color:var(--border-hairline)] rounded-xl border border-[color:var(--border-hairline)] bg-card">
        {groups.map((group) => (
          <li
            key={group.key}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
          >
            <div className="flex min-w-0 flex-1 basis-72 flex-col gap-2">
              <span className="font-semibold">{group.title}</span>
              <NameChips>
                {group.who.map((who) => (
                  <NameChip
                    key={who.label}
                    name={who.label}
                    href={who.href ?? undefined}
                  />
                ))}
              </NameChips>
            </div>
            {group.remind.length > 0 ? (
              <LotButton
                projectId={projectId}
                label={w.remind}
                run={{ kind: "remind", contactIds: group.remind }}
              />
            ) : (
              group.href && (
                <ViewLink
                  href={group.href}
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                  })}
                >
                  <ButtonRoll>{w.open}</ButtonRoll>
                </ViewLink>
              )
            )}
          </li>
        ))}
      </ul>
    </StepSection>
  );
}

/** « Plus tard · N », folded: what waits for another step, and for which. */
export function PlanLater({ steps }: { steps: LaterStep[] }) {
  if (steps.length === 0) return null;
  return (
    <Fold summary={fr.legalDemarches.work.later.title(steps.length)}>
      <ul className="flex flex-col gap-2">
        {steps.map((step) => (
          <li key={step.key} className="flex flex-col">
            <ViewLink
              href={step.href}
              className="self-start text-[length:var(--type-body-sm)] font-medium hover:underline"
            >
              {step.title}
            </ViewLink>
            {step.after && (
              <span className="text-caption text-[color:var(--text-secondary)]">
                {step.after}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Fold>
  );
}
