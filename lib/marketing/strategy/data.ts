import type { StrategyStepData } from "@/lib/strategy/step-data";
import type { JourneyStep } from "@/lib/ui/journey";

import { strategySteps } from "./steps";

/** The Stratégie's two points for the person looking, from what the
 * Stratégie already reads (strategyStepData). */
export function strategyFrieze(
  projectId: string,
  ctx: Pick<StrategyStepData, "steps" | "project" | "isOwner" | "validators">,
): JourneyStep[] {
  return strategySteps(projectId, ctx.steps, {
    owner: ctx.project.ownerName
      ? { name: ctx.project.ownerName, viewer: ctx.isOwner }
      : null,
    directionName:
      ctx.validators.find((v) => v.role === "direction")?.name ?? null,
  });
}
