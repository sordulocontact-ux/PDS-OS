import type {
  SourceStepView,
  SourceTitle,
} from "@/lib/master-workflow/source-step";

import { SourceChooser } from "./source-chooser";
import { SourceImport } from "./source-import";
import { ReopenedLine } from "./source-received";
import { SourceStart } from "./source-start";
import { SourceCounts, type SourceListItem } from "./source-title-list";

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
 * The Source of a title, under « À confirmer : Marée basse · Prêt : Ciel
 * bas » when the project has several (subject 03, maquette « Sources
 * audio »): each title named and leading to its own Source, the one shown
 * marked. No list of titles beside the step, a third way to choose one
 * beside a journey that is already that title's (Sacha, 29/11/2026).
 */
export function SourceFrame({
  view,
  list,
  activeId,
  children,
}: {
  view: SourceStepView;
  list: SourceListItem[];
  activeId: string;
  children: React.ReactNode;
}) {
  // The vocals awaited, read on the step's titles when the page did not
  // say it (a collective's view holds the title shown only).
  const items = list.map((item) => ({
    ...item,
    awaited: item.awaited ?? view.titles.find((x) => x.id === item.id)?.awaited,
  }));
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {list.length > 1 && (
        <SourceCounts
          projectId={view.projectId}
          items={items}
          activeId={activeId}
        />
      )}
      {children}
    </div>
  );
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
  return (
    <SourceFrame view={view} list={list} activeId={title.id}>
      <ReopenedLine view={view} title={title} />
      {empty ? (
        <SourceStart
          projectId={view.projectId}
          masterId={title.id}
          title={sourceTitleLabel(title, list)}
          start={title.status.start}
          // A reopened step already says where the title starts again.
          canChoose={view.canConfirm && !title.status.reopened}
          organizationId={view.organizationId}
        />
      ) : (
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
    </SourceFrame>
  );
}
