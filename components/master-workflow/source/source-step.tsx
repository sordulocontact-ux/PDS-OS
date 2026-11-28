import { IconDisc } from "@/components/icons";
import { DocumentCard } from "@/components/ui/document-card";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { ToneCallout } from "@/components/ui/tone-callout";
import { catalog } from "@/lib/i18n/fr/catalog";
import { masterSource } from "@/lib/i18n/fr/master-source";
import type {
  SourceStepView,
  SourceTitle,
} from "@/lib/master-workflow/source-step";
import { formatShortDay } from "@/lib/utils/day";

import { masterReceived } from "@/lib/i18n/fr/master-received";

import { AudioFileActions } from "./audio-file-actions";
import { AudioFileCard } from "@/components/master-workflow/shared/audio-file-card";
import { ReplaceSourceButton } from "./newer-source";
import { SourceChooser } from "./source-chooser";
import { SourceImport } from "./source-import";
import {
  pickSourceTitle,
  SourceFrame,
  sourceGestureFirst,
} from "./source-lead";
import { ReceivedSource, ReopenedLine } from "./source-received";
import { SourceStart } from "./source-start";
import type { SourceListItem } from "./source-title-list";

const fr = { catalog, masterReceived, masterSource };

const t = fr.masterSource;

/**
 * The Source step's content (proto `master-v2.html`, subject 03): one title
 * at a time, the project's titles with their state beside it (SourceFrame),
 * its file as a card — the source in force, the final vocals awaited or
 * arrived, or the master final received. The owner's gesture on a title
 * still to confirm heads the step instead (SourceLead, the page's `lead`).
 */
export function SourceStep({
  view,
  titleId,
  list,
}: {
  view: SourceStepView;
  titleId: string | null;
  list: SourceListItem[];
}) {
  const title = pickSourceTitle(view, titleId);
  if (!title) return <ToneCallout tone="info">{t.noTitle}</ToneCallout>;
  const shown: SourceTitle = title;
  if (sourceGestureFirst(view, title)) return null;
  return (
    <SourceFrame projectId={view.projectId} list={list} activeId={shown.id}>
      <TitleSource view={view} title={shown} />
    </SourceFrame>
  );
}

function TitleSource({
  view,
  title,
}: {
  view: SourceStepView;
  title: SourceTitle;
}) {
  if (title.received)
    return <ReceivedSource view={view} title={title} file={title.received} />;
  // Nothing to start from, seen by someone who does not confirm: the
  // import, for whoever writes the Catalogue.
  if (
    !title.current &&
    !title.declared &&
    title.candidates.length === 0 &&
    !title.existingMix
  )
    return (
      <SourceStart
        projectId={view.projectId}
        masterId={title.id}
        start={title.status.start}
        canChoose={false}
        organizationId={view.organizationId}
      />
    );
  if (title.declared)
    return (
      <ToneCallout tone="success">
        {t.existing.declared(
          title.declared.fileName,
          title.declared.by,
          formatShortDay(title.declared.at),
          title.declared.reason,
        )}
      </ToneCallout>
    );
  const current = title.current;
  return (
    <>
      <ReopenedLine view={view} title={title} />
      {title.newer && (
        <section className="flex flex-col gap-3">
          <ToneCallout tone="success">
            <b className="font-semibold">{t.newer.title}</b>{" "}
            {title.newer.fileName} (
            {t.versionMeta(
              title.candidates.length,
              fr.catalog.audioStates[title.newer.audioState],
              title.newer.addedBy,
              formatShortDay(title.newer.createdAt),
              false,
            )}
            )
          </ToneCallout>
          <AudioFileCard
            file={title.newer}
            badge={{ tone: "info", label: t.newer.proposed }}
            line={t.stems.value(title.stems.count, title.stems.latest)}
          />
          {view.engineer && (
            <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
              {t.newer.engineer(view.engineer)}
            </p>
          )}
          {view.canConfirm && (
            <ReplaceSourceButton
              projectId={view.projectId}
              masterId={title.id}
              fileId={title.newer.id}
              engineer={view.engineer}
            />
          )}
        </section>
      )}
      {title.awaited && !title.newer && current && (
        <ToneCallout tone="warning">
          {t.waiting(title.artists, current.vocalsPending)} {t.watching}
        </ToneCallout>
      )}

      {current && <CurrentSource view={view} title={title} current={current} />}

      {/* Who else waits is said once, by the step (« En attente de … »,
          StepPanel), never again here (Sacha, 27/11/2026). */}
      {view.canConfirm && (
        // A confirmed source: « Changer la source » reopens the form.
        <SourceChooser
          projectId={view.projectId}
          title={title}
          mixV1Due={view.mixV1Due}
          organizationId={view.organizationId}
          imports={
            <SourceImport
              organizationId={view.organizationId}
              masterId={title.id}
            />
          }
        />
      )}
    </>
  );
}

/** The source in force: its file as a card (subject 03), what was decided
 * on its vocals under it. */
function CurrentSource({
  view,
  title,
  current,
}: {
  view: SourceStepView;
  title: SourceTitle;
  current: NonNullable<SourceTitle["current"]>;
}) {
  const working = current.vocalsFinal === false;
  const line = t.current.source(
    current.confirmedBy,
    formatShortDay(current.confirmedAt),
    working,
  );
  const plan = current.plan && (
    <FactRows>
      <FactRow
        label={t.plan.chosen}
        value={current.plan === "wait" ? t.plan.wait : t.plan.anticipate}
        source={t.plan.decidedBy(current.confirmedBy)}
      />
    </FactRows>
  );
  if (!current.version)
    return (
      <>
        <DocumentCard name={current.fileName} line={line} icon={IconDisc} />
        {plan}
      </>
    );
  return (
    <>
      <AudioFileCard
        file={current.version}
        badge={{ tone: "success", label: fr.masterReceived.state.confirmed }}
        line={line}
      >
        {view.organizationId && (
          <AudioFileActions
            organizationId={view.organizationId}
            masterId={title.id}
            file={current.version}
          />
        )}
      </AudioFileCard>
      {plan}
    </>
  );
}
