import { notFound } from "next/navigation";

import { BriefFormView } from "@/components/framing/brief/brief-form-view";
import { BriefDecide } from "@/components/framing/brief/brief-decide";
import { BriefRead } from "@/components/framing/brief/brief-read";
import { BriefVersionDoc } from "@/components/framing/brief/brief-version-doc";
import { FramingStepFrame } from "@/components/framing/framing-step-frame";
import { BriefActions } from "@/components/framing/guide/brief-actions";
import { BriefRequestsSection } from "@/components/framing/requests/brief-requests-section";
import { BriefDocument } from "@/components/ui/brief-document";
import { Fold } from "@/components/ui/fold";
import { ToneCallout } from "@/components/ui/tone-callout";
import { can } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import {
  fieldOf,
  isBriefFieldKey,
  modelFromSnapshot,
  type BriefFieldKey,
} from "@/lib/framing/brief-form";
import { briefFileName } from "@/lib/framing/brief-pdf";
import { loadBriefRequests } from "@/lib/framing/brief-requests";
import { briefChanges, snapshotOf } from "@/lib/framing/brief-snapshot";
import { framingJourneyContext } from "@/lib/framing/journey-context";
import { fr } from "@/lib/i18n/fr";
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
 * Cadrage › Brief de cadrage (proto « cadrage-simple.html » v2, Sacha
 * 04/12/2026): the Brief IS the form, a Planche of cards (Sacha 04/12: « en
 * planche comme le marketing »). Its author reads one card per fact, what
 * PDS OS knows already there (creation, Catalogue, Réseau, the exchange),
 * opens a card to change it, places the deadlines on the axis of the days
 * and sends it in one gesture.
 * The direction reads the version sent as a document, on the same page,
 * and decides at its bottom. Once sent or validated, everyone reads the
 * document; the versions before are folded.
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
  const { k, stage, canEdit, access, project, model } = ctx;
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
      <div className="flex flex-col gap-5">
        {returned?.change_comment && (
          <ToneCallout tone="warning" role="note">
            {t.note(
              returned.decidedByName ?? validatorName,
              returned.change_comment,
            )}
          </ToneCallout>
        )}
        <BriefFormView
          projectId={projectId}
          model={model}
          validatorName={validatorName}
          resend={Boolean(returned)}
          initialOpen={initialOpen}
        />
      </div>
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
    // Sent or validated, the Cadrage is frozen (RLS): its deadlines are the
    // version's, placed on the Planche; a version sent back reads as sent.
    const live = fieldOf(model, "target_date")?.editor;
    const frozen =
      shown === latest && shown.state !== "changes_requested"
        ? {
            items: k.deadlines,
            release: live?.kind === "date" ? live.value : null,
          }
        : null;
    // A version sent before 04/12/2026 has no lines of the form: it reads
    // as it was sent, by its six dimensions.
    body = snap?.brief ? (
      <BriefRead
        projectId={projectId}
        model={modelFromSnapshot(snap.brief)}
        title={title}
        status={status}
        actions={actions}
        changes={changesOf()}
        footer={footer}
        deadlines={frozen}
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
          projectId={projectId}
          model={{ ...model, missing: [] }}
          title={fr.framingJourney.steps.brief.title}
          status={{
            tone: briefVersionTone.approved ?? "success",
            label: ti.brief.states.approved,
          }}
        />
      </div>
    );

  // Every version but the one shown, folded, with the direction's return.
  const older = sent.filter((b) => b !== shown);
  const previous = older.length > 0 && (
    <Fold summary={t.previous(older.length)}>
      <ul className="flex flex-col gap-2">
        {older.map((b) => (
          <li
            key={b.id}
            className="flex flex-col gap-1 rounded-lg border border-[color:var(--border-hairline)] bg-card px-3 py-3 text-body-sm"
          >
            <span>
              <span className="font-semibold">{t.versionTitle(b.version)}</span>
              <span className="text-[color:var(--text-secondary)]">
                {" · "}
                {(ti.brief.states as Record<string, string>)[b.state] ??
                  b.state}
              </span>
            </span>
            {b.change_comment && (
              <span className="text-caption text-[color:var(--text-secondary)]">
                {t.note(b.decidedByName ?? "—", b.change_comment)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Fold>
  );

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
        {previous}
      </div>
    </FramingStepFrame>
  );
}
