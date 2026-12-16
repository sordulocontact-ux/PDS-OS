import { IconChevronDown } from "nucleo-sharp-essential";

import { BlockCard } from "@/components/legal/readiness/block-card";
import { ControlLines } from "@/components/legal/readiness/control-lines";
import { PolicyMenu } from "@/components/legal/readiness/policy-menu";
import { ValidateReleaseButton } from "@/components/legal/readiness/readiness-gestures";
import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { StepSection } from "@/components/shell/journey/step-section";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legalReadiness } from "@/lib/i18n/fr/legal-readiness";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import type { LegalReadiness } from "@/lib/legal/readiness/controls";
import { LEGAL_READY_KEY } from "@/lib/ui/legal-steps";
import { formatDay } from "@/lib/utils/day";

const fr = { legalReadiness };
const t = fr.legalReadiness;

/**
 * « Prêt pour la sortie » (ticket Juridique 08, JUR-07; proto du Juridique
 * validé le 07/12/2026, lot 6): the verdict in one line, the label's policy
 * in its « ⋯ » (the direction); « Ce qui bloque la sortie », a card per
 * block with whom it waits for and « Corriger dans … » (the direction's
 * waiver beside it); « À suivre » in lines; « Fait » folded; the direction's
 * « Valider la sortie avant The Orchard » last, once nothing blocks. No
 * tiles: their figures are the sections' titles (audit, G5); the source
 * behind an ⓘ (G6). The verdict is computed, never stored.
 */
export async function ReadyStep({ projectId }: { projectId: string }) {
  const { readiness, clearances, viewerName } =
    await legalJourneyContext(projectId);
  const canDecide = clearances.canValidate;
  const r = readiness;
  const open = Boolean(r && !r.validated);
  const done = r ? r.controls.filter((c) => c.status === "ok" && !c.final) : [];
  const follow = r ? r.toFollow.filter((c) => !c.final) : [];
  return (
    <LegalStepFrame projectId={projectId} stepKey={LEGAL_READY_KEY}>
      {r && (
        <div className="flex flex-col gap-6">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <Verdict r={r} />
            </div>
            {canDecide && open && (
              <PolicyMenu projectId={projectId} sacemBlocks={r.sacemBlocks} />
            )}
          </div>
          {r.blocking.length > 0 && (
            <StepSection title={t.sections.blocking(r.blocking.length)}>
              <ul className="@container flex flex-col divide-y divide-[color:var(--border-hairline)] rounded-xl border border-[color:var(--border-hairline)] bg-card">
                {r.blocking.map((c) => (
                  <BlockCard
                    key={c.key}
                    projectId={projectId}
                    control={c}
                    viewer={viewerName}
                    canDecide={canDecide && open}
                  />
                ))}
              </ul>
            </StepSection>
          )}
          {follow.length > 0 && (
            <StepSection title={t.sections.follow(follow.length)}>
              <ControlLines rows={follow} viewer={viewerName} />
            </StepSection>
          )}
          {done.length > 0 && (
            <details className="group/done flex flex-col gap-3">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 self-start rounded-md py-1 text-body-sm text-[color:var(--text-secondary)] outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)] [&::-webkit-details-marker]:hidden">
                {t.sections.done(done.length)}
                <IconChevronDown
                  aria-hidden
                  className="size-3 transition-transform group-open/done:rotate-180"
                />
              </summary>
              <div className="pt-3">
                <ControlLines rows={done} viewer={viewerName} done />
              </div>
            </details>
          )}
          {/* The direction decides last, at the foot (PRINCIPES 4). */}
          {open && canDecide && r.verdict !== "no" && (
            <div className="flex items-center gap-1">
              <ValidateReleaseButton projectId={projectId} />
              <FactSourceHint label={t.head.validateNote(r.toFollow.length)} />
            </div>
          )}
        </div>
      )}
    </LegalStepFrame>
  );
}

/** Where the release stands, in one line. */
function Verdict({ r }: { r: LegalReadiness }) {
  const v = t.verdict;
  const waivedBy = r.controls.find((c) => c.waiver)?.waiver?.by;
  const [tone, title, sub] = r.deliveredOn
    ? ([
        "success",
        v.delivered,
        v.deliveredOn(formatDay(r.deliveredOn)),
      ] as const)
    : r.validated
      ? ([
          "success",
          v.validated,
          v.validatedBy(r.validated.by, r.validated.at),
        ] as const)
      : r.verdict === "no"
        ? (["danger", v.no, v.blocking(r.blocking.length)] as const)
        : ([
            "info",
            v.ready,
            waivedBy ? v.waived(waivedBy) : v.nothing,
          ] as const);
  return (
    <ToneCallout tone={tone} role="status">
      <b className="font-semibold">{title}</b> · {sub}
    </ToneCallout>
  );
}
