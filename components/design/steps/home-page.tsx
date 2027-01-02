import type { ProjectStepProps } from "@/lib/marketing/plan/page-props";
import { notFound } from "next/navigation";

import { FactRow, FactRows } from "@/components/ui/fact-row";
import { DesignStepFrame } from "@/components/design/design-step-frame";
import { CreativeBlock } from "@/components/design/home/creative-block";
import { DesignExchange } from "@/components/design/home/design-exchange";
import { DesignStartWays } from "@/components/design/home/start-ways";
import { StepWaiting } from "@/components/shell/journey/step-waiting";
import { designSheetData } from "@/lib/design/call-sheet-data";
import { designJourneyContext } from "@/lib/design/journey-context";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { formatShortDay, formatShortInstant } from "@/lib/utils/day";

const fr = { designSteps };

const t = fr.designSteps.home;

/**
 * Direction créative › Démarrer (audit du parcours Marketing, lot 5): who
 * carries the direction (« Écrit aussi les fiches · Oui / Non »), then the
 * way in — a creative exchange prepared in the step, or « Commencer
 * directement ». The project's facts and the deliverables received left the
 * screen (the head says the project, the actions come from the Brief de
 * sortie; « Ajouter un livrable » is a revision of the Brief). Started
 * directly, the two ways in stay offered until the brief is sent.
 */
export async function DesignHomeBody({ params }: ProjectStepProps) {
  const { projectId } = await params;
  const ctx = await designJourneyContext(projectId);
  if (!ctx) notFound();
  const { project, data, start } = ctx;
  const home = ctx.steps[0];
  const chosenCall = start.path === "call" && !ctx.call;
  const callData =
    chosenCall && ctx.isOwner ? await designSheetData(project, data) : null;

  // Started directly, the way in can still change until the direction is
  // submitted (as the Cadrage and the Stratégie, Sacha 06/11/2026).
  const direction = ctx.detail.find((s) => s.key === "direction");
  const canChange =
    ctx.isOwner &&
    !ctx.call &&
    direction !== undefined &&
    direction.status !== "waiting" &&
    direction.status !== "done";

  let way: React.ReactNode = null;
  if (start.path === "direct" && canChange)
    way = (
      <DesignStartWays
        projectId={projectId}
        chosen={null}
        callData={null}
        started
        startedOn={
          start.pathAt ? formatShortDay(start.pathAt, { bare: true }) : null
        }
      />
    );
  else if (start.path === "direct")
    way = (
      <FactRows>
        <FactRow
          label={t.start.departure}
          value={`${t.start.direct_} · ${t.start.directBy(ctx.nameOf(start.pathBy) || "—")}`}
        />
      </FactRows>
    );
  else if (ctx.call) way = <DesignExchange ctx={ctx} />;
  else if ((ctx.isOwner || ctx.isCreative) && home.status !== "blocked")
    way = (
      <DesignStartWays
        projectId={projectId}
        chosen={
          chosenCall
            ? {
                by: ctx.nameOf(start.pathBy) || "—",
                at: start.pathAt ? formatShortInstant(start.pathAt) : "—",
              }
            : null
        }
        callData={callData}
        directOnly={!ctx.isOwner}
      />
    );
  else if (ctx.people.direction.responsible) way = <StepWaiting step={home} />;

  return (
    <DesignStepFrame projectId={projectId} stepKey="home">
      <CreativeBlock ctx={ctx} />
      {way}
    </DesignStepFrame>
  );
}
