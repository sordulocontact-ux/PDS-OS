import type { ProjectStepProps } from "@/lib/marketing/plan/page-props";
import { notFound } from "next/navigation";

import { CreativeBriefForm } from "@/components/design/brief-step/creative-brief-form";
import { CreativeBriefRead } from "@/components/design/brief-step/creative-brief-read";
import type { BriefReference } from "@/components/design/brief-step/creative-references";
import type { BriefTopic } from "@/components/design/brief-step/creative-topic-row";
import { EstablishBriefButton } from "@/components/design/brief-step/establish-brief-button";
import { DesignDecision } from "@/components/design/design-decision";
import { DesignStepFrame } from "@/components/design/design-step-frame";
import { DocumentCard } from "@/components/ui/document-card";
import { ReturnCallout } from "@/components/ui/return-callout";
import { StatusDot } from "@/components/ui/status-dot";
import { routes } from "@/lib/auth/redirects";
import { DESIGN_TOPICS } from "@/lib/design/intentions";
import { designJourneyContext } from "@/lib/design/journey-context";
import { DIRECTION_TARGET, targetKeyOf } from "@/lib/design/reference-rules";
import { loadReferenceViews } from "@/lib/design/references";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { isLocked } from "@/lib/ui/journey";

const fr = { designSteps };

const t = fr.designSteps.creativeBrief;
const REQUIRED = new Set(["story", "tone"]);

/**
 * Direction créative › Brief créatif (audit du parcours Marketing, lot 5;
 * a form whose controls are in sight since 01/01/2027): one document instead
 * of four steps — Intention and Ton (the direction's intentions), the
 * references of the direction, Palette and Ce qu'on évite — written by the
 * responsible créatif (`CreativeBriefForm`), sent to the direction, read line
 * by line (`CreativeBriefRead`) and validated at its foot in one decision
 * (Valider / Demander une modification, the reason in a modal). The
 * references by deliverable, the merge and split of intentions and the import
 * stay in the code; the versioned brief (PDF) is established once validated.
 */
export async function DesignCreativeBriefBody({ params }: ProjectStepProps) {
  const { projectId } = await params;
  const ctx = await designJourneyContext(projectId);
  if (!ctx) notFound();
  const { data, directionPhase: phase, latestDirection: latest } = ctx;
  const step = ctx.steps[1];
  const returned = phase === "changes_requested" || phase === "rejected";
  const editable =
    (ctx.isCreative || ctx.isOwner) &&
    data.canWrite &&
    !isLocked(step.status) &&
    (phase === "draft" || returned);
  const topics: BriefTopic[] = DESIGN_TOPICS.map((topic) => {
    const mine = data.intentions.filter(
      (x) => x.topic === topic && x.target === "direction",
    );
    const confirmed = mine.filter((x) => x.status === "confirmed");
    return {
      topic,
      required: REQUIRED.has(topic),
      value: confirmed.map((x) => x.value).join("\n") || null,
      proposals: data.intentions
        .filter(
          (x) =>
            x.topic === topic &&
            x.status === "proposed" &&
            (x.target === "direction" || x.target === "unassigned"),
        )
        .map((x) => ({ id: x.id, value: x.value, quote: x.sourceQuote })),
    };
  });
  const references = (
    await loadReferenceViews(projectId, data.references, {
      linkThumbnails: true,
    })
  ).filter((r) => r.links.some((l) => targetKeyOf(l) === DIRECTION_TARGET));
  const shown: BriefReference[] = references.map((r) => ({
    id: r.id,
    name: r.name,
    href: r.href,
    thumbnail: r.thumbnail,
    targets: r.links.map(targetKeyOf),
  }));
  const validator = ctx.validator?.name ?? "—";
  const sent = phase === "pending" || phase === "approved";
  const last = latest?.decisions.at(-1) ?? null;
  const stored = ctx.briefs[0] ?? null;
  return (
    <DesignStepFrame projectId={projectId} stepKey="brief">
      {/* A form and its document read in one column, as the Fiche. */}
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4">
        {editable ? (
          <h2
            id="a-vous"
            className="text-[length:var(--type-body-xl)] leading-[var(--type-body-xl-lh)] font-semibold"
          >
            {returned ? t.fix : t.write}
          </h2>
        ) : null}
        {returned && last && (
          <ReturnCallout
            by={last.decidedByName}
            outcome={t.changes.toLowerCase()}
            note={last.comment ?? ""}
          />
        )}
        {sent ? (
          <DocumentCard
            name={latest ? t.doc(latest.number) : t.docDraft}
            action={
              <StatusDot
                tone={phase === "approved" ? "success" : "info"}
                label={phase === "approved" ? t.validated : t.toValidate}
                showLabel
              />
            }
          >
            <CreativeBriefRead topics={topics} references={shown} flush />
          </DocumentCard>
        ) : editable ? (
          <CreativeBriefForm
            projectId={projectId}
            organizationId={data.organizationId}
            topics={topics}
            references={shown}
            sendLabel={returned ? t.resend : t.send(validator)}
          />
        ) : (
          <CreativeBriefRead topics={topics} references={shown} />
        )}
        {phase === "pending" && latest && ctx.isValidator && (
          <DesignDecision
            id="direction-decision"
            projectId={projectId}
            submissionId={latest.id}
            title={null}
            labels={{
              approve: t.approve,
              changes: t.changes,
              approved: t.approved,
              changed: t.changed,
            }}
            commentLabel={t.reason}
            commentHint={t.reason}
            commentRequired={fr.designSteps.sheets.changesRequired}
            reasonInDialog
          />
        )}
        {phase === "approved" &&
          (stored ? (
            <a
              className="self-start text-body-sm underline underline-offset-4"
              href={routes.projectDesignBriefPdf(projectId, stored.number)}
            >
              {t.pdf(stored.number)}
            </a>
          ) : (
            (ctx.isCreative || ctx.isOwner) &&
            data.canWrite && (
              <EstablishBriefButton
                projectId={projectId}
                label={t.establish}
                done={t.established}
              />
            )
          ))}
      </div>
    </DesignStepFrame>
  );
}
