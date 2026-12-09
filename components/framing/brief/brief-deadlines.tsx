"use client";

import {
  IconAlarmClock,
  IconBoxArchive,
  IconCalendarStar,
  IconPlus,
  IconStarTrail,
} from "nucleo-sharp-essential";

import { DeadlineEditor } from "@/components/framing/intel/deadline-line";
import { IconDisc } from "@/components/icons";
import { PageAside } from "@/components/shell/page-aside";
import { Button } from "@/components/ui/button";
import type { BoardKinds } from "@/components/ui/planche/model";
import { PlancheBoard } from "@/components/ui/planche/planche-board";
import {
  DEADLINE_LANE,
  type PlancheDeadline,
} from "@/lib/framing/deadline-planche";
import { deadlineName } from "@/lib/framing/deadline-when";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { planche } from "@/lib/i18n/fr/planche";

import { useDeadlinePlanche } from "./use-deadline-planche";

const t = framingBrief.deadlines;
const names = framingIntel.deadlineKinds;

/** The kinds of a deadline, each its icon (no colour per kind). */
const KINDS: BoardKinds = {
  master_final: { label: names.master_final, icon: IconDisc },
  delivery: { label: names.delivery, icon: IconBoxArchive },
  release: { label: names.release, icon: IconCalendarStar },
  promotion: { label: names.promotion, icon: IconStarTrail },
  other: { label: names.other, icon: IconAlarmClock },
};

/**
 * « Échéances » of the Brief de cadrage on the Planche, the board of the
 * Brief de sortie (Sacha 04/12/2026: « en planche comme le marketing »):
 * one lane, the release the Brief says, each deadline at its J-n, « À
 * dater » for one without a day to count from; « Planning » or « Liste »,
 * zoom by the axis. For its author « + Échéance » and a card open the panel
 * at the right (PageAside, the card being created drawn as it is typed), a
 * card moves by dragging or the arrows; for who reads, the same board.
 */
export function BriefDeadlines({
  projectId,
  deadlines,
  release,
  editable,
}: {
  projectId: string;
  deadlines: PlancheDeadline[];
  // The Brief's « Sortie le » (ISO day), else none.
  release: string | null;
  editable: boolean;
}) {
  const p = useDeadlinePlanche({ projectId, deadlines, release });
  const creating = p.panel !== null && p.opened === null;
  return (
    <>
      <PlancheBoard
        title={t.title}
        kinds={KINDS}
        lanes={[{ key: DEADLINE_LANE, name: t.lane, date: release }]}
        items={p.items}
        onOpen={editable ? p.open : undefined}
        onMove={editable ? p.move : undefined}
        selectedKey={p.selectedKey}
        trayDrop={false}
        notice={
          p.notice && (
            <span
              role="status"
              className="flex items-center gap-2 text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]"
            >
              {p.notice.text}
              <Button
                size="sm"
                variant="link"
                className="h-auto px-0"
                onClick={p.undoNotice}
              >
                {planche.undo}
              </Button>
            </span>
          )
        }
        action={
          editable && (
            <Button size="sm" variant="outline" onClick={p.startNew}>
              <IconPlus aria-hidden data-icon="inline-start" />
              {t.add}
            </Button>
          )
        }
      />
      {editable && (
        <PageAside
          open={p.panel !== null}
          title={p.opened ? deadlineName(p.opened) : t.newTitle}
          onClose={p.close}
          returnFocusId={p.returnFocusId}
        >
          {/* Keyed: another card opened starts its own form. */}
          <DeadlineEditor
            key={p.opened?.id ?? "new"}
            projectId={projectId}
            deadline={p.opened}
            onDone={p.close}
            onDraft={creating ? p.setDraft : undefined}
            bare
          />
        </PageAside>
      )}
    </>
  );
}
