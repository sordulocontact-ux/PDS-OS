import { notFound } from "next/navigation";

import { BriefDecide } from "@/components/framing/brief/brief-decide";
import { BriefNotes } from "@/components/framing/brief/brief-notes";
import { BriefRead } from "@/components/framing/brief/brief-read";
import { BriefTalkView } from "@/components/framing/brief/brief-talk-view";
import { BriefVersionsFold } from "@/components/framing/brief/brief-versions-fold";
import { BriefVersionDoc } from "@/components/framing/brief/brief-version-doc";
import { FramingStepFrame } from "@/components/framing/framing-step-frame";
import { BriefActions } from "@/components/framing/guide/brief-actions";
import { BriefRequestsSection } from "@/components/framing/requests/brief-requests-section";
import { BriefDocument } from "@/components/ui/brief-document";
import { ProjectCover } from "@/components/projects/project-cover";
import { ToneCallout } from "@/components/ui/tone-callout";
import { can } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import {
  isBriefFieldKey,
  modelFromSnapshot,
  type BriefFieldKey,
} from "@/lib/framing/brief-form";
import { framingTalkQuestions } from "@/lib/framing/brief-talk";
import { loadFramingTalk } from "@/lib/framing/brief-talk-load";
import { briefFileName } from "@/lib/framing/brief-pdf";
import { loadBriefRequests } from "@/lib/framing/brief-requests";
import { briefChanges, snapshotOf } from "@/lib/framing/brief-snapshot";
import { framingJourneyContext } from "@/lib/framing/journey-context";
import { fr } from "@/lib/i18n/fr";
import { projectCoverUrls } from "@/lib/projects/covers";
import { projectKindLabel } from "@/lib/projects/labels";
import { briefVersionTone } from "@/lib/ui/state-tones";

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

// The Cadrage's old questions (links kept in notifications, Travail, PO)
// land on their line of the Brief.
const LINE_OF: Record<string, BriefFieldKey> = {
  contributors: "creative_direction",
  constraints: "calendar_constraints",
};

/**
 * Cadrage › Brief de cadrage (proto brief-questions.html, version 13, Sacha
 * 14/12/2026): its author writes it in conversation with PO — the recap of
 * what PO understood (the exchange, notes, the creation), its questions one
 * at a time, the Brief read back at the end, sent in one gesture.
 * The direction reads the version sent as the same document, on the same
 * page, and decides at its bottom. Once sent or validated, everyone reads
 * the document; the versions before are folded.
 */
export default async function FramingBriefPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/framing/brief">) {
  const { projectId } = await params;
  const sp = await searchParams;
  const showAll = sp.demandes === "toutes";
  const asked = first(sp.ligne);
  const initialOpen = isBriefFieldKey(asked)
    ? asked
    : asked && LINE_OF[asked]
      ? LINE_OF[asked]
      : null;
  const [ctx, loadedRequests] = await Promise.all([
    framingJourneyContext(projectId),
    loadBriefRequests(projectId),
  ]);
  if (!ctx) notFound();
  const { k, stage, canEdit, access, project } = ctx;
  const [talk, covers] = await Promise.all([
    loadFramingTalk(ctx),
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
  // The Brief as the conversation reads it (fresh when the kept view
  // missed a write of the same gesture).
  const model = talk.model;
  // The Brief read back: the project's cover and name, its kind.
  const sheet = {
    cover: (
      <ProjectCover
        title={project.title}
        url={covers.get(project.id) ?? null}
        size="md"
      />
    ),
    name: project.title,
    kind: fr.talkWords.framing.kind([
      projectKindLabel({
        type: project.type,
        musicFormat: project.musicFormat,
        contentFormatName: project.contentFormat?.name ?? null,
      }),
      ...(k.titles.length > 1
        ? [fr.talkWords.framing.titles(k.titles.length)]
        : []),
    ]),
  };
  const t = fr.framingBrief;
  const ti = fr.framingIntel;
  const requests = loadedRequests ?? [];
  const step = ctx.steps.find((s) => s.key === "brief");
  const latest = k.briefs[0] ?? null;
  const pending = k.framing.pendingValidation;
  const working = stage === "not_started" || stage === "in_progress";
  const validatorName = ctx.validator?.name ?? "—";
  const writes =
    canEdit &&
    working &&
    latest?.state !== "sent" &&
    step?.status !== "blocked";

  // The versions the direction received, latest first.
  const sent = k.briefs.filter((b) => b.sent_at);
  const shown = writes ? null : (sent[0] ?? null);
  const before = shown ? sent[1] : null;
  const changesOf = () => {
    const now = shown ? snapshotOf(shown.content) : null;
    const then = before ? snapshotOf(before.content) : null;
    if (!now || !then || !before) return null;
    const list = briefChanges(then, now);
    return list.length
      ? fr.framingJourney.brief.changedSince(
          before.version,
          list
            .map((c) =>
              fr.framingJourney.brief.change(c.label, c.before, c.after),
            )
            .join(" ; "),
        )
      : null;
  };

  let body: React.ReactNode = null;
  if (step?.status === "blocked") body = null;
  else if (writes) {
    const returned = latest?.state === "changes_requested" ? latest : null;
    body = (
      <BriefTalkView
        projectId={projectId}
        model={model}
        questions={framingTalkQuestions(model, talk.facts)}
        intro={talk.intro}
        lead={
          returned?.change_comment
            ? fr.talkWords.thread.change(
                returned.decidedByName ?? validatorName,
                returned.change_comment,
              )
            : null
        }
        initialKey={initialOpen}
        validatorName={validatorName}
        resend={Boolean(returned)}
        {...sheet}
        head={<BriefNotes projectId={projectId} />}
      />
    );
  } else if (shown) {
    const snap = snapshotOf(shown.content);
    const status = {
      tone: briefVersionTone[shown.state] ?? "neutral",
      label:
        (ti.brief.states as Record<string, string>)[shown.state] ?? shown.state,
    };
    const actions = (
      <BriefActions
        key="brief-actions"
        projectId={projectId}
        pdfHref={routes.projectFramingBriefPdf(projectId, shown.version)}
        fileName={briefFileName(project.title)}
        canShare={canEdit || can(access, "validate")}
      />
    );
    const decides =
      shown.state === "sent" &&
      pending &&
      pending.validatorPersonId === access.personId;
    const footer = decides ? (
      <BriefDecide projectId={projectId} validationId={pending.id} />
    ) : null;
    const title = t.versionTitle(shown.version);
    // A version sent before 04/12/2026 has no lines of the form: it reads
    // as it was sent, by its six dimensions.
    body = snap?.brief ? (
      <BriefRead
        model={modelFromSnapshot(snap.brief)}
        title={title}
        status={status}
        actions={actions}
        changes={changesOf()}
        footer={footer}
        {...sheet}
      />
    ) : snap ? (
      <BriefDocument
        title={title}
        status={status}
        actions={actions}
        changes={changesOf()}
        footer={footer}
      >
        <BriefVersionDoc snapshot={snap} />
      </BriefDocument>
    ) : null;
  } else if (stage === "validated")
    // A Cadrage validated before the versions reads live.
    body = (
      <div className="flex flex-col gap-4">
        <ToneCallout tone="neutral">{t.legacy}</ToneCallout>
        <BriefRead
          model={{ ...model, missing: [] }}
          title={fr.framingJourney.steps.brief.title}
          status={{
            tone: briefVersionTone.approved ?? "success",
            label: ti.brief.states.approved,
          }}
          {...sheet}
        />
      </div>
    );

  // Every version but the one shown, folded, with the direction's return.
  const older = sent.filter((b) => b !== shown);

  return (
    <FramingStepFrame projectId={projectId} stepKey="brief">
      <div className="flex flex-col gap-5">
        {body}
        {/* Corrections asked one by one before 04/12/2026: shown only when
            there are some (a mandatory one still holds the send, in SQL). */}
        <BriefRequestsSection
          projectId={projectId}
          requests={requests}
          versions={k.briefs}
          showAll={showAll}
          hrefOf={(all) =>
            `${routes.projectFramingBrief(projectId)}${all ? "?demandes=toutes" : ""}`
          }
          canAnswer={canEdit && working}
          viewerPersonId={access.personId}
        />
        <BriefVersionsFold versions={older} />
      </div>
    </FramingStepFrame>
  );
}
