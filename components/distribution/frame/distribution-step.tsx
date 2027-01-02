import { StepPanel } from "@/components/shell/journey/step-panel";
import { StepWaiting } from "@/components/shell/journey/step-waiting";
import { buttonVariants } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { can } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { LEGAL_READY_KEY } from "@/lib/ui/legal-steps";
import { cn } from "@/lib/utils";
import {
  StepBlockers,
  StepToolsBlock,
} from "@/components/shell/module/step-tools-block";
import type { DistributionContext } from "@/lib/distribution/journey-context";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { stepChoiceKey, type StepRef } from "@/lib/step-tools/model";
import { isLocked } from "@/lib/ui/journey";
import type { DistributionStep as StepKey } from "@/lib/ui/distribution-steps";
import type { Tone } from "@/lib/ui/state-tones";

const fr = { distributionJourney };

const t = fr.distributionJourney;

/**
 * One step of the Distribution on the right of its journey (StepPanel): the
 * grid, a locked step's « Se débloque quand… » and « Ce qui viendra », the
 * reason of a return in its head, the step's content.
 */
export function DistributionStep({
  ctx,
  stepKey,
  badge,
  returned,
  children,
}: {
  ctx: DistributionContext;
  stepKey: StepKey;
  badge?: { tone: Tone; label: string };
  returned?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const step = ctx.steps.find((s) => s.key === stepKey);
  if (!step) return null;
  const locked = isLocked(step.status);
  const acts = stepKey === "prep" ? [] : t.acts[stepKey];
  // Blockers and noted information of the step (sub-lot C6), a
  // collective's release's own (lot 15): never shared with its other
  // releases (audit des parcours du 29/11/2026).
  const subjectId = ctx.releaseId;
  const stepRef: StepRef = {
    projectId: ctx.project.id,
    module: "distribution",
    stepKey,
    subjectId,
  };
  const choices = ctx.steps.map((s) => ({
    key: stepChoiceKey({ module: "distribution", stepKey: s.key, subjectId }),
    label: s.title,
  }));
  return (
    <StepPanel
      step={step}
      steps={ctx.steps}
      badge={badge}
      returned={locked ? undefined : returned}
      review={<ReleaseValidationBand ctx={ctx} stepKey={stepKey} />}
      blockers={<StepBlockers stepRef={stepRef} steps={choices} />}
      // Its noted informations stay readable on a locked step; the tools
      // themselves are never offered there (StepToolsBlock `locked`).
      notes={
        <StepToolsBlock stepRef={stepRef} steps={choices} locked={locked} />
      }
    >
      {locked ? (
        acts.length > 0 ? (
          <section className="flex flex-col gap-2">
            <h3 className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] font-semibold text-[color:var(--text-secondary)]">
              {t.coming}
            </h3>
            <ol className="flex flex-col gap-1.5 text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)]">
              {acts.map((label, index) => (
                <li key={label} className="flex gap-2">
                  <span className="text-[color:var(--text-tertiary)]">
                    {index + 1}.
                  </span>
                  <span>
                    {label}
                    <span className="text-[color:var(--text-tertiary)]">
                      {" · "}
                      {whoActs(ctx, stepKey, index)}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ) : null
      ) : (
        children
      )}
    </StepPanel>
  );
}

/** The dossier validated, the deposit waits for the direction's « Valider
 * la sortie »: who acts, said where the project's owner stops, with the
 * direction's button on its side. */
function ReleaseValidationBand({
  ctx,
  stepKey,
}: {
  ctx: DistributionContext;
  stepKey: StepKey;
}) {
  if (stepKey !== "dossier" && stepKey !== "deposit") return null;
  const dossier = ctx.steps.find((s) => s.key === "dossier");
  if (
    dossier?.status !== "done" ||
    !ctx.legalReady ||
    ctx.legalReady.done ||
    ctx.cycle?.deposit
  )
    return null;
  const todo = t.legalReady.todo;
  if (can(ctx.access, "validate"))
    return (
      <ViewLink
        href={routes.projectLegalStep(ctx.project.id, LEGAL_READY_KEY)}
        className={cn(buttonVariants(), "self-start")}
      >
        {todo}
      </ViewLink>
    );
  return (
    <StepWaiting
      who={ctx.validator?.name ?? t.legalReady.direction}
      todo={todo}
    />
  );
}

// The second gesture of the Dossier and of the Clôture is the validator's.
function whoActs(ctx: DistributionContext, key: StepKey, index: number) {
  const byValidator = (key === "dossier" || key === "closure") && index === 1;
  return byValidator
    ? (ctx.validator?.name ?? t.toAppoint)
    : (ctx.project.ownerName ?? "—");
}
