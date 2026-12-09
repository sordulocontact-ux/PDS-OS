import {
  ProposeClosure,
  ReopenClosure,
} from "@/components/distribution/closure/closure-gestures";
import { DecideClosure } from "@/components/distribution/closure/decide-closure";
import { StopDistribution } from "@/components/distribution/closure/stop-distribution";
import { ReserveList } from "@/components/distribution/closure/reserve-list";
import {
  ConditionLines,
  ReserveCards,
} from "@/components/distribution/closure/closure-parts";
import { DocumentCard } from "@/components/ui/document-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { DistributionContext } from "@/lib/distribution/journey-context";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { formatShortInstant } from "@/lib/utils/day";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.closure;
const c = fr.distribution.closure;

/**
 * « Clôture » (proto step `closure`): the conditions of a normal closure,
 * then the owner's proposal — normal, with reserves (each followed by a
 * member, by a date, with the proof that lifts it), or, ahead of The
 * Orchard's acceptance, a decision of the direction (recette DIST-003) —,
 * the decision, and once closed the reserves followed until lifted
 * (DIST-007), never green, with « Rouvrir le suivi ».
 */
export function ClosureStep({ ctx }: { ctx: DistributionContext }) {
  const cl = ctx.closure;
  const current = cl.current;
  const owner = ctx.project.ownerName ?? "—";
  const validator = ctx.validator?.name ?? fr.distributionJourney.toAppoint;
  const direction = t.directionDecides;
  const step = ctx.steps.find((s) => s.key === "closure");
  if (current?.status === "closed") {
    const stopped =
      current.kind === "cancelled" || current.kind === "abandoned";
    const label = stopped
      ? c.kinds[current.kind]
      : current.kind === "reserves"
        ? fr.distributionJourney.summary.closedReserves(current.reserves.length)
        : fr.distributionJourney.summary.closedNormal;
    const at = formatShortInstant(current.decidedAt ?? current.proposedAt);
    return (
      <div className="flex flex-col gap-4">
        <ToneCallout
          tone={current.kind === "normal" ? "success" : "warning"}
          as="div"
        >
          <strong className="font-semibold">
            {stopped && current.reasonKind
              ? t.closedStop(
                  label,
                  c.reasonKinds[current.reasonKind],
                  at,
                  current.decidedBy,
                )
              : t.closed(label, at, current.decidedBy)}
          </strong>
          {current.arbitration && (
            <span className="block">
              {t.arbitrationLine(current.arbitration)}
            </span>
          )}
        </ToneCallout>
        {cl.reserveRows.length > 0 && (
          <ReserveList
            projectId={ctx.project.id}
            organizationId={ctx.tracking.organizationId}
            rows={cl.reserveRows}
          />
        )}
        {cl.canEdit && <ReopenClosure projectId={ctx.project.id} />}
      </div>
    );
  }
  if (current?.status === "pending") {
    return (
      <div className="flex flex-col gap-4">
        {/* Who is awaited is said by the step (StepPanel); the proposal
            reads as a document, decided at its foot. */}
        <DocumentCard
          name={`${c.kinds[current.kind]}${current.reasonKind ? ` · ${c.reasonKinds[current.reasonKind]}` : ""}`}
          line={t.proposedBy(formatShortInstant(current.proposedAt), current.proposedBy)}
        >
          <div className="flex flex-col gap-4 px-3.5 py-4 modern:px-4">
            <ConditionLines ctx={ctx} />
            {current.arbitration && (
              <p className="flex flex-col gap-1">
                <span className="text-caption text-[color:var(--text-secondary)]">{c.arbitration}</span>
                <span className="whitespace-pre-line">{current.arbitration}</span>
              </p>
            )}
            {current.reserves.length > 0 && <ReserveCards reserves={current.reserves} />}
          </div>
        </DocumentCard>
        {cl.canDecide && (
          <>
            <DecideClosure
              projectId={ctx.project.id}
              closureId={current.id}
              owner={owner}
            />
          </>
        )}
      </div>
    );
  }
  const reserves = cl.readiness.reserves;
  const proposes =
    cl.canEdit && cl.readiness.canPropose && step?.status !== "blocked";
  return (
    <div className="flex flex-col gap-4">
      <ConditionLines ctx={ctx} />
      {proposes &&
        (reserves.length === 0 ? (
          <ToneCallout tone="neutral">{t.noReserve(validator)}</ToneCallout>
        ) : (
          <h3 className="flex items-center gap-1 text-body-md font-semibold">
            {t.reserves}
            <FactSourceHint label={t.reservesBody} />
          </h3>
        ))}
      {proposes && (
        <ProposeClosure
          projectId={ctx.project.id}
          reserves={reserves}
          accepted={cl.readiness.accepted}
          members={cl.members}
          ownerPersonId={ctx.project.ownerPersonId}
          validator={validator}
          direction={direction}
        />
      )}
      {cl.canEdit && <StopDistribution projectId={ctx.project.id} />}
      {!cl.canEdit && (
        <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
          {t.later(owner)}
        </p>
      )}
    </div>
  );
}

/** A refused closure's reason, in head of the owner's step (rule 6). */
export function closureReturn(ctx: DistributionContext) {
  const latest = ctx.closure.closures[0];
  return latest?.status === "rejected" && latest.decisionNote
    ? { by: latest.decidedBy ?? "—", note: latest.decisionNote }
    : null;
}
