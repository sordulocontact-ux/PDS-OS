import type {
  SourceStepView,
  SourceTitle,
} from "@/lib/master-workflow/source-step";

import { SourceChooser } from "./source-chooser";
import { SourceImport } from "./source-import";
import { ReopenedLine } from "./source-received";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import { masterSource } from "@/lib/i18n/fr/master-source";

import { SourceStart } from "./source-start";
import type { SourceListItem } from "./source-title-list";

const fr = { masterReceived, masterSource };

/** The title the step shows: the one in the URL, else the first still to
 * confirm or without a file, else the first whose vocals are awaited, else
 * the first. */
export function pickSourceTitle(
  view: SourceStepView,
  titleId: string | null,
): SourceTitle | null {
  return (
    view.titles.find((x) => x.id === titleId) ??
    view.titles.find(
      (x) => x.status.source === "to_confirm" || x.status.source === "missing",
    ) ??
    view.titles.find((x) => x.awaited) ??
    view.titles[0] ??
    null
  );
}

/** The owner has the title's source to give: their gesture heads the step
 * (StepPanel `lead`, Akili's feedback of 02/11/2026). A master final
 * received is not one: its gesture is at the Master final. */
export function sourceGestureFirst(
  view: SourceStepView,
  title: SourceTitle | null,
): title is SourceTitle {
  return Boolean(
    view.canConfirm &&
    title &&
    !title.current &&
    !title.declared &&
    title.status.source !== "received",
  );
}

/**
 * The Source of a title. No line of counts above it any more (« À
 * confirmer : … · Prêt : … », audit Master du 04/12/2026, M-G6): the title
 * is chosen in the trail, its one selector.
 */
export function SourceFrame({
  children,
}: {
  view?: SourceStepView;
  list?: SourceListItem[];
  activeId?: string;
  children: React.ReactNode;
}) {
  return <div className="flex min-w-0 flex-col gap-5">{children}</div>;
}

/** The title as the project names it (a collective's « Titre de Jay (à
 * nommer) »), else its Catalogue name. */
export const sourceTitleLabel = (title: SourceTitle, list: SourceListItem[]) =>
  list.find((item) => item.id === title.id)?.label ?? title.title;

/**
 * The owner's gesture on a title not confirmed yet, at the head of the
 * step: no audio → « D'où part « titre » ? » and the import of that file;
 * else the file's card, the question on the vocals and « Confirmer ce
 * fichier » (or, for a mix ready, « Utiliser ce mix comme mix final »).
 */
export function SourceLead({
  view,
  title,
  list,
}: {
  view: SourceStepView;
  title: SourceTitle;
  list: SourceListItem[];
}) {
  const empty = title.candidates.length === 0 && !title.existingMix;
  const label = sourceTitleLabel(title, list);
  // A reopened step already says where the title starts again.
  const canChoose = view.canConfirm && !title.status.reopened;
  return (
    <SourceFrame>
      {/* The gesture said first, as a title (audit du 04/12/2026, M-B3).
       * With no audio, the question is the title: the import follows the
       * answer (Sacha, 17/12/2026). */}
      <h2 className="text-body-lg font-semibold text-balance">
        {empty
          ? canChoose
            ? fr.masterReceived.start.legend(label)
            : fr.masterSource.lead.start(label)
          : title.existingMix
            ? fr.masterSource.lead.mix(label)
            : fr.masterSource.lead.confirm(label)}
      </h2>
      <ReopenedLine view={view} title={title} />
      {empty ? (
        <SourceStart
          projectId={view.projectId}
          masterId={title.id}
          title={label}
          start={title.status.start}
          canChoose={canChoose}
          titled
          organizationId={view.organizationId}
        />
      ) : (
        <SourceChooser
          // One title's answers never carry over to the next one shown
          // after a confirmation (played on 05/12/2026).
          key={title.id}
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
    </SourceFrame>
  );
}
