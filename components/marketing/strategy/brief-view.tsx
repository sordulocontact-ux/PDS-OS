import { PdfExportButton } from "@/components/ui/pdf-export-button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { BoardView } from "@/lib/ui/planche/view";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import type { StrategyStepData } from "@/lib/strategy/step-data";

import type { TalkOpening } from "@/components/ui/talk/brief-talk-props";
import type { TalkOrigin, TalkQuestion } from "@/lib/brief-talk/types";
import { talkWords } from "@/lib/i18n/fr/brief-talk";

import { BriefErrorsProvider, type BriefMissing } from "./brief-errors";
import { BriefSend } from "./brief-gestures";
import { BriefPlanche } from "./brief-planche";
import { BriefReadDoc } from "./brief-read-doc";
import { MarketingBriefTalk } from "./brief-talk-view";
import { MarketingSheet } from "./marketing-sheet";

const t = marketingStrategy;

/**
 * The Brief de sortie on its page (proto brief-questions, Sacha 14/12/2026;
 * the Planche of briefs-moins-algo): for the owner who writes it, PO's
 * questions alone while they are asked (« Démarrer » first, `start`, Sacha
 * 17/12/2026; what the Cadrage decided, what PO
 * understood of the positioning and the public, the questions, the planning
 * as the last one), then the Brief read back and « Envoyer à … » with the
 * PDF — a change asked said first. Who does not
 * write yet (Stratégie not started) or any more (sent) reads the facts and
 * the Planche; who decides reads it as a document (`BriefReadDoc`).
 */
export function BriefView({
  projectId,
  ctx,
  brief,
  view = null,
  talk,
  start = null,
  cover,
}: {
  projectId: string;
  ctx: StrategyStepData;
  brief: BriefData;
  // The conversation's questions and PO's first sentence.
  talk: { questions: TalkQuestion[]; intro: TalkOrigin };
  // « Démarrer » as the conversation's first step, for who writes: until
  // the Stratégie is started, the only screen.
  start?: TalkOpening | null;
  cover: React.ReactNode;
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
  // « Envoyer » only once the Stratégie is started (its « Démarrer » done):
  // before, the Brief is locked and the gesture is « Démarrer la stratégie ».
  const started = ctx.steps.find((s) => s.key === "start")?.status === "done";
  // Written only once started: before, StepPanel makes the step inert, so
  // « + Action » or « Écrire le positionnement » would look active and not
  // answer (12/12/2026). Read as it will be, nothing to press.
  const editable = ctx.canEdit && started;
  const missing: BriefMissing[] = [
    ...(!brief.positioning?.value ? (["positioning"] as const) : []),
    ...(!brief.audience.value ? (["audience"] as const) : []),
    ...(brief.rows.length === 0 ? (["actions"] as const) : []),
    ...(brief.rows.some((r) => r.ref.kind === "proposal")
      ? (["proposals"] as const)
      : []),
  ];
  if (latest && !ctx.canEdit)
    return (
      <BriefReadDoc
        projectId={projectId}
        projectTitle={ctx.project.title}
        brief={brief}
        document={latest}
        mineToDecide={Boolean(mineToDecide)}
        cover={cover}
      />
    );
  // Sent or validated, the Brief is read; returned or never sent, written
  // — not started yet, by its first step (`start`).
  const writing =
    ctx.canEdit &&
    (started || Boolean(start)) &&
    !(latest && ["sent", "approved"].includes(latest.state));
  const changeBy =
    returned?.reviews.find((r) => r.state === "changes_requested")?.name ??
    direction;
  // The Planche: the last question of the conversation for who writes
  // (Sacha 16/12/2026: « sinon on l'oublie »), under the facts for who reads.
  const planche = (
    <BriefPlanche
      projectId={projectId}
      rows={brief.rows}
      releases={brief.releases}
      editable={editable}
      view={view}
    />
  );
  // The send and the PDF: under the Brief read back once the questions are
  // answered (`after`).
  const send = (
    <div className="flex flex-wrap items-start gap-3">
      {editable && (
        <BriefSend
          projectId={projectId}
          label={returned ? t.todo.resend(direction) : t.todo.send(direction)}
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
  );
  return (
    <BriefErrorsProvider>
      <div className="flex min-w-0 flex-col gap-6">
        {returned?.changeComment && !writing && (
          <ToneCallout tone="warning" role="note">
            {t.note(changeBy, returned.changeComment)}
          </ToneCallout>
        )}
        {writing ? (
          <MarketingBriefTalk
            projectId={projectId}
            brief={brief}
            questions={talk.questions}
            intro={talk.intro}
            lead={
              returned?.changeComment
                ? talkWords.thread.change(changeBy, returned.changeComment)
                : null
            }
            planche={planche}
            opening={start}
            after={send}
            cover={cover}
            name={ctx.project.title}
          />
        ) : (
          <>
            <MarketingSheet
              brief={brief}
              cover={cover}
              name={ctx.project.title}
            />
            <div className="flex min-w-0 flex-col gap-6">
              {planche}
              {send}
            </div>
          </>
        )}
      </div>
    </BriefErrorsProvider>
  );
}
