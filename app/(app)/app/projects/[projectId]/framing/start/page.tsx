import { notFound } from "next/navigation";

import { CallFacts } from "@/components/calls/call-facts";
import { FramingStepFrame } from "@/components/framing/framing-step-frame";
import { FramingExchange } from "@/components/framing/start/framing-exchange";
import { ExchangeLater } from "@/components/framing/start/exchange-later";
import { StartWays } from "@/components/framing/start/start-ways";
import { routes } from "@/lib/auth/redirects";
import { callSheetData } from "@/lib/framing/call-sheet-data";
import { framingJourneyContext } from "@/lib/framing/journey-context";
import { recommendedStart } from "@/lib/framing/lines";
import { fr } from "@/lib/i18n/fr";
import { formatShortInstant } from "@/lib/utils/day";

/**
 * Cadrage › Démarrer (proto « cadrage-simple.html », 04/12/2026): the two
 * ways in — « Préparer un échange », « Commencer directement » —, nothing
 * above them; once chosen, « Départ » — started directly (an exchange can
 * still be prepared), or the framing exchange from its preparation to its
 * summary to the participants.
 */
export default async function FramingStartPage({
  params,
}: PageProps<"/app/projects/[projectId]/framing/start">) {
  const { projectId } = await params;
  const ctx = await framingJourneyContext(projectId);
  if (!ctx) notFound();
  const { k, assessment, project, canEdit, call, access } = ctx;
  const t = fr.framingJourney.start;
  const step = ctx.steps[0];
  const chosen = Boolean(call) || step.status === "done";

  let body: React.ReactNode;
  if (call)
    body = (
      <FramingExchange
        projectId={projectId}
        call={call}
        assessment={assessment}
        canEdit={canEdit}
        ownerName={project.ownerName}
        validatorName={ctx.validator?.name ?? null}
        mePersonId={access.personId}
        briefHref={
          canEdit &&
          ["current", "rework"].includes(
            ctx.steps.find((s) => s.key === "brief")?.status ?? "",
          )
            ? routes.projectFramingStep(projectId, "brief")
            : null
        }
      />
    );
  else if (chosen) {
    // Started directly: the step is done, « Départ » says it; an exchange
    // can still be prepared by the owner while the Brief is written.
    const started = project.stages.find((s) => s.key === "framing");
    const at = started?.stateChangedAt ?? null;
    body = (
      <>
        <CallFacts
          facts={[
            {
              label: t.departure,
              value: t.departureDirect(
                project.ownerName,
                at ? formatShortInstant(at) : "—",
              ),
            },
          ]}
        />
        {canEdit && ctx.stage === "in_progress" && (
          <ExchangeLater defaults={await callSheetData(k, assessment)} />
        )}
      </>
    );
  } else
    body = canEdit ? (
      <StartWays
        projectId={projectId}
        recommended={recommendedStart(assessment.counts)}
        callDefaults={await callSheetData(k, assessment)}
      />
    ) : (
      <p className="text-caption text-[color:var(--text-tertiary)]">
        {t.waiting(project.ownerName ?? "—")}
      </p>
    );

  return (
    <FramingStepFrame projectId={projectId} stepKey="start">
      <div className="flex flex-col gap-5">{body}</div>
    </FramingStepFrame>
  );
}
