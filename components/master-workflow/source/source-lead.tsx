import type {
  SourceStepView,
  SourceTitle,
} from "@/lib/master-workflow/source-step";

import { SourceChooser } from "./source-chooser";
import { SourceImport } from "./source-import";
import { ReopenedLine } from "./source-received";
import { SourceStart } from "./source-start";
import {
  SourceCounts,
  type SourceListItem,
  SourceTitleList,
} from "./source-title-list";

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
 * The Source of every title at once (subject 03, maquette « Sources
 * audio »): « 6 titres prêts · 1 à confirmer », the titles with their dot on
 * the left, the title shown on the right. One title: its content alone.
 */
export function SourceFrame({
  projectId,
  list,
  activeId,
  children,
}: {
  projectId: string;
  list: SourceListItem[];
  activeId: string;
  children: React.ReactNode;
}) {
  if (list.length < 2)
    return <div className="flex min-w-0 flex-col gap-5">{children}</div>;
  return (
    <div className="flex flex-col gap-4">
      <SourceCounts items={list} />
      <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <SourceTitleList
          projectId={projectId}
          items={list}
          activeId={activeId}
        />
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </div>
    </div>
  );
}

/**
 * The owner's gesture on a title not confirmed yet, at the head of the
 * step: no audio → « D'où part ce titre ? » and the import of that file;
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
    <SourceFrame projectId={view.projectId} list={list} activeId={title.id}>
      <ReopenedLine view={view} title={title} />
      {empty ? (
        <SourceStart
          projectId={view.projectId}
          masterId={title.id}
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
            <SourceImport
              organizationId={view.organizationId}
              masterId={title.id}
            />
          }
        />
      )}
    </SourceFrame>
  );
}
