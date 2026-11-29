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
import { MissingStemsRow } from "@/components/master-workflow/round/stems-row";
import { ReplaceSourceButton } from "./newer-source";
import { SourceChooser } from "./source-chooser";
import { SourceImport } from "./source-import";
import {
  pickSourceTitle,
  SourceFrame,
  sourceGestureFirst,
  sourceTitleLabel,
} from "./source-lead";
import { ReceivedSource, ReopenedLine } from "./source-received";
import { SourceStart } from "./source-start";
import type { SourceListItem } from "./source-title-list";

const fr = { catalog, masterReceived, masterSource };

const t = fr.masterSource;

/**
 * The Source step's content (proto `master-v2.html`, subject 03): one title
 * at a time, chosen in the trail, under the titles' counts (SourceFrame),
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
  // A master final received: its Source was done outside, the titles'
  // counts say nothing about it (Sacha, 29/11/2026).
  return (
    <SourceFrame
      view={view}
      list={shown.received ? [] : list}
      activeId={shown.id}
    >
      <TitleSource
        view={view}
        title={shown}
        label={sourceTitleLabel(shown, list)}
      />
    </SourceFrame>
  );
}

function TitleSource({
  view,
  title,
  label,
}: {
  view: SourceStepView;
  title: SourceTitle;
  label: string;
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
        title={label}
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
      {/* Its final vocals awaited: their import, for this title, is the
          gesture the step waits for (Sacha, 29/11/2026: « on ne sait pas
          c'est quel son et où le faire »); once dropped, the new version is
          proposed as the source below. */}
      {title.awaited && !title.newer && (
        <SourceImport
          organizationId={view.organizationId}
          masterId={title.id}
          vocals
        />
      )}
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
      {current && <CurrentSource view={view} title={title} current={current} />}

      {/* Who else waits, the final vocals included, is said once, by the
          step (« En attente de … », StepPanel), never again here (Sacha,
          27/11/2026; audit of 29/11/2026). */}
      {view.canConfirm && (
        // A confirmed source: « Changer la source » reopens the form.
        <SourceChooser
          projectId={view.projectId}
          title={title}
          mixV1Due={view.mixV1Due}
          organizationId={view.organizationId}
          imports={
            // A server element handed to a client one: keyed (React's
            // « unique key » warning, audit of 29/11/2026).
            <SourceImport
              key="import"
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
  // The separated tracks the mix asks for, said where the source is
  // confirmed, not discovered at the sending (audit du 29/11/2026, 16).
  // Until the package left (the mix link's engineer) and never for a mix
  // declared final.
  const stemsMissing =
    title.stems.count === 0 && !title.declared && view.engineer === null;
  const plan = (current.plan || stemsMissing) && (
    <FactRows>
      {current.plan && (
        <FactRow
          label={t.plan.chosen}
          value={current.plan === "wait" ? t.plan.wait : t.plan.anticipate}
          source={t.plan.decidedBy(current.confirmedBy)}
        />
      )}
      {stemsMissing && (
        <MissingStemsRow
          organizationId={view.organizationId}
          masterId={title.id}
          title={title.title}
        />
      )}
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
