import { PdfExportButton } from "@/components/ui/pdf-export-button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { BoardView } from "@/lib/ui/planche/view";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import type { StrategyStepData } from "@/lib/strategy/step-data";

import { BriefErrorsProvider, type BriefMissing } from "./brief-errors";
import { BriefFacts } from "./brief-facts";
import { BriefSend } from "./brief-gestures";
import { BriefPlanche } from "./brief-planche";
import { BriefReadDoc } from "./brief-read-doc";

const t = marketingStrategy;

/**
 * The Brief de sortie on its page, as a Planche (proto briefs-moins-algo,
 * « Planche 3 », Sacha 04/12/2026): a change asked said above; the facts in
 * cards (what the Cadrage decided, read with ⓘ; the positioning and the
 * public, slots filled on the spot); the actions on the rétroplanning; then
 * « Envoyer à … » for the owner and the PDF. Who does not write, and everyone
 * once it is sent, reads it as a document (`BriefReadDoc`).
 */
export function BriefView({
  projectId,
  ctx,
  brief,
  view = null,
}: {
  projectId: string;
  ctx: StrategyStepData;
  brief: BriefData;
  // « Planning » or « Liste » asked in the address (?vue=).
  view?: BoardView | null;
}) {
  const direction =
    ctx.validators.find((v) => v.role === "direction")?.name ?? t.direction;
  const latest = brief.latest;
  const mineToDecide =
    latest?.state === "sent" &&
    latest.reviews.some(
      (r) => r.personId === ctx.access.personId && r.state === "pending",
    );
  const returned = latest?.state === "changes_requested" ? latest : null;
  const editable = ctx.canEdit;
  // « Envoyer » only once the Stratégie is started (its « Démarrer » done):
  // before, the Brief is locked and the gesture is « Démarrer la stratégie ».
  const started = ctx.steps.find((s) => s.key === "start")?.status === "done";
  const missing: BriefMissing[] = [
    ...(!brief.positioning?.value ? (["positioning"] as const) : []),
    ...(!brief.audience.value ? (["audience"] as const) : []),
    ...(brief.rows.length === 0 ? (["actions"] as const) : []),
    ...(brief.rows.some((r) => r.ref.kind === "proposal")
      ? (["proposals"] as const)
      : []),
  ];
  if (latest && !editable)
    return (
      <BriefReadDoc
        projectId={projectId}
        projectTitle={ctx.project.title}
        brief={brief}
        document={latest}
        mineToDecide={Boolean(mineToDecide)}
        view={view}
      />
    );
  return (
    <BriefErrorsProvider>
      <div className="flex min-w-0 flex-col gap-6">
        {returned?.changeComment && (
          <ToneCallout tone="warning" role="note">
            {t.note(
              returned.reviews.find((r) => r.state === "changes_requested")
                ?.name ?? direction,
              returned.changeComment,
            )}
          </ToneCallout>
        )}
        <BriefFacts projectId={projectId} brief={brief} editable={editable} />
        <BriefPlanche
          projectId={projectId}
          rows={brief.rows}
          releases={brief.releases}
          editable={editable}
          view={view}
        />
        <div className="flex flex-wrap items-start gap-3">
          {editable && started && (
            <BriefSend
              projectId={projectId}
              label={
                returned ? t.todo.resend(direction) : t.todo.send(direction)
              }
              missing={missing}
            />
          )}
          <PdfExportButton
            href={routes.projectMarketingPdf(projectId)}
            fileName={t.pdf.fileName(ctx.project.title)}
            label={t.export}
            pendingLabel={t.pdf.pending}
            failedLabel={t.pdf.failed}
            variant="outline"
          />
        </div>
      </div>
    </BriefErrorsProvider>
  );
}
