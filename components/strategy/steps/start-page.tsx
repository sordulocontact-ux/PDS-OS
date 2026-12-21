import type { ProjectStepProps } from "@/lib/marketing/plan/page-props";
import { notFound } from "next/navigation";

import { CallFacts } from "@/components/calls/call-facts";
import { StrategyStepFrame } from "@/components/strategy/journey/strategy-step-frame";
import { StrategyExchange } from "@/components/strategy/start/strategy-exchange";
import { StrategyStartWays } from "@/components/strategy/start/strategy-start-ways";
import type { TalkOpening } from "@/components/ui/talk/brief-talk-props";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import { strategyJourney } from "@/lib/i18n/fr/strategy-journey";
import { strategySheetData } from "@/lib/strategy/call-sheet-data";
import { callWhen } from "@/lib/calls/prep/dates";
import { knownAtStart } from "@/lib/strategy/start-reco";
import {
  strategyStepData,
  type StrategyStepData,
} from "@/lib/strategy/step-data";
import { formatShortDay, formatShortInstant } from "@/lib/utils/day";

const fr = { strategyJourney, marketingStrategy };

/** The way in the code recommends: an exchange when more is missing than
 * known (ticket § 1). */
function startRecommended(ctx: StrategyStepData): "call" | "po" {
  const known = knownAtStart({
    openNeeds: ctx.data.openNeeds.length,
    referenceDate: ctx.data.referenceDate,
    envelopeCents: ctx.project.budgetCents,
    framingObjective: ctx.data.framingObjective.text,
  });
  return 8 - known > known ? "call" : "po";
}

/**
 * « Démarrer » as the first screen of the Stratégie's conversation, for its
 * owner who writes (Sacha 17/12/2026: no frieze any more): the exchange
 * once prepared — planned, recorded, processed, its summary — else the two
 * ways in as tiles. The same pieces as the step below, without the links
 * to the Brief: the conversation's « Continuer » is the way on.
 */
export async function strategyStartOpening(
  projectId: string,
  ctx: StrategyStepData,
  shown: boolean,
): Promise<TalkOpening> {
  const { project, call } = ctx;
  const t = fr.strategyJourney.start;
  const head = {
    topic: fr.marketingStrategy.points.start,
    done: ctx.steps[0]?.status === "done",
    shown,
  };
  if (call)
    return {
      ...head,
      // The call block names the exchange: the title says the gesture, or
      // which exchange once held.
      title: call.recorded
        ? t.departureCall(callWhen(call.occurredAt))
        : fr.strategyJourney.todo.holdOn(
            formatShortDay(call.occurredAt, { bare: true }),
          ),
      body: (
        <StrategyExchange
          projectId={projectId}
          call={call}
          model={ctx.model}
          canEdit={ctx.isOwner}
          ownerName={project.ownerName}
          validatorNames={fr.strategyJourney.names(
            ctx.validators.map((v) => v.name),
          )}
          mePersonId={ctx.access.personId}
        />
      ),
    };
  const started = ctx.sources.workspace;
  return {
    ...head,
    title: fr.marketingStrategy.start.ask,
    body: (
      <StrategyStartWays
        tiles
        projectId={projectId}
        recommended={startRecommended(ctx)}
        callDefaults={await strategySheetData(
          project,
          ctx.data,
          ctx.budget.lines,
        )}
        started={head.done}
        startedOn={
          started ? formatShortDay(started.startedAt, { bare: true }) : null
        }
      />
    ),
  };
}

/**
 * Stratégie › Démarrer la stratégie (proto stratEntry, ticket § 1): the two
 * ways in, the project and its release being in the module's head (Ibé
 * 02/11/2026, « bruit à nettoyer »); once chosen,
 * « Départ » — started directly, or the strategy exchange from its
 * preparation to its summary to the participants. Started directly, the
 * two ways in stay offered while it is open: the start can always change.
 */
export async function StrategyStartBody({ params }: ProjectStepProps) {
  const { projectId } = await params;
  const ctx = await strategyStepData(projectId);
  if (!ctx) notFound();
  const { project, data, call, model, isOwner, access, steps } = ctx;
  const t = fr.strategyJourney.start;
  const step = steps[0];
  const names = fr.strategyJourney.names(ctx.validators.map((v) => v.name));
  const recommended = startRecommended(ctx);
  const callDefaults = () => strategySheetData(project, data, ctx.budget.lines);

  let body: React.ReactNode;
  if (call)
    body = (
      <StrategyExchange
        projectId={projectId}
        call={call}
        model={model}
        canEdit={isOwner}
        ownerName={project.ownerName}
        validatorNames={names}
        mePersonId={access.personId}
        open={ctx.canEdit && ctx.stage === "in_progress"}
      />
    );
  else if (step.status === "done") {
    const started = ctx.sources.workspace;
    // Started directly, the two ways in stay offered while the strategy is
    // open (as the Cadrage, Sacha 06/11/2026); the line « Départ » for
    // whoever reads without the cards.
    body =
      ctx.canEdit && ctx.stage === "in_progress" ? (
        <StrategyStartWays
          projectId={projectId}
          recommended={recommended}
          callDefaults={await callDefaults()}
          started
          startedOn={
            started ? formatShortDay(started.startedAt, { bare: true }) : null
          }
        />
      ) : (
        <CallFacts
          facts={[
            {
              label: t.departure,
              value: t.departureDirect(
                started?.startedBy ?? project.ownerName,
                started ? formatShortInstant(started.startedAt) : "—",
              ),
            },
          ]}
        />
      );
  } else
    body =
      isOwner && step.status === "current" ? (
        <StrategyStartWays
          projectId={projectId}
          recommended={recommended}
          callDefaults={await callDefaults()}
        />
      ) : (
        step.status === "current" && (
          <p className="text-caption text-[color:var(--text-tertiary)]">
            {t.waiting(project.ownerName ?? "—")}
          </p>
        )
      );

  return (
    <StrategyStepFrame projectId={projectId} stepKey="start">
      <div className="flex flex-col gap-5">{body}</div>
    </StrategyStepFrame>
  );
}
