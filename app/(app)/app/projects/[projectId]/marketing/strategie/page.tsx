import { notFound } from "next/navigation";

import { BriefView } from "@/components/marketing/strategy/brief-view";
import { ProjectCover } from "@/components/projects/project-cover";
import { StrategyStepFrame } from "@/components/strategy/journey/strategy-step-frame";
import { StrategyStartBody } from "@/components/strategy/steps/start-page";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import { boardViewOf } from "@/lib/ui/planche/view";
import { loadBriefData } from "@/lib/marketing/strategy/brief-data";
import { marketingTalkQuestions } from "@/lib/marketing/strategy/brief-talk";
import { loadMarketingTalkFacts } from "@/lib/marketing/strategy/brief-talk-load";
import { projectCoverUrls } from "@/lib/projects/covers";
import { strategyFrieze } from "@/lib/marketing/strategy/data";
import { strategyPointOf } from "@/lib/marketing/strategy/steps";
import { strategyStepData } from "@/lib/strategy/step-data";

export const metadata = { title: marketingStrategy.title };

/**
 * The Stratégie (proto marketing-action.html): Démarrer → Brief de sortie,
 * one point at a time (`?etape=`), without it the viewer's point, else the
 * open one. The direction validates on the Brief's page.
 */
export default async function MarketingStrategyPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/marketing/strategie">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const ctx = await strategyStepData(projectId);
  if (!ctx) notFound();
  const steps = strategyFrieze(projectId, ctx);
  const asked = strategyPointOf(query.etape);
  const point =
    asked ??
    steps.find((s) => s.actor?.viewer)?.key ??
    (steps[0]?.status === "done" ? "brief" : "start");
  if (point === "start")
    return (
      <StrategyStartBody
        params={Promise.resolve({ projectId })}
        searchParams={Promise.resolve(query)}
      />
    );
  const brief = await loadBriefData(projectId, ctx);
  const project = ctx.project;
  const [talk, covers] = await Promise.all([
    loadMarketingTalkFacts(projectId, brief),
    projectCoverUrls(
      [
        {
          id: project.id,
          coverPath: project.coverPath,
          firstMasterId: project.masters[0]?.id ?? null,
        },
      ],
      "thumb",
    ),
  ]);
  return (
    <StrategyStepFrame projectId={projectId} stepKey="validation">
      <BriefView
        projectId={projectId}
        ctx={ctx}
        brief={brief}
        view={boardViewOf(query.vue)}
        talk={{
          questions: marketingTalkQuestions(brief, talk.facts),
          intro: talk.intro,
        }}
        cover={
          <ProjectCover
            title={project.title}
            url={covers.get(project.id) ?? null}
            size="md"
          />
        }
      />
    </StrategyStepFrame>
  );
}
