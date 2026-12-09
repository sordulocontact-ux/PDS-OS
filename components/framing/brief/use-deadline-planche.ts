"use client";

import { useOptimistic, useState, useTransition } from "react";

import type { DeadlineDraft } from "@/components/framing/intel/deadline-line";
import { toast } from "@/components/ui/toast";
import type { BoardItem, BoardMove } from "@/components/ui/planche/model";
import { cardId } from "@/components/ui/planche/planche-board";
import { updateDeadline } from "@/lib/framing/actions/questions";
import {
  DEADLINE_LANE,
  deadlineCards,
  movedDeadline,
  type PlancheDeadline,
} from "@/lib/framing/deadline-planche";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { planche } from "@/lib/i18n/fr/planche";
import { dayOf, shortWeekday } from "@/lib/ui/planche/days";
import { dayOffset } from "@/lib/strategy/calendar";

const t = framingBrief.deadlines;
const DRAFT = "draft";

/** The panel: a deadline opened, or one being created. */
export type DeadlinePanelState = { id: string } | { id: typeof DRAFT } | null;

/**
 * The deadlines of the Brief de cadrage on the Planche: their cards against
 * the release day, a move written at once (optimistic, « Déplacée à … »
 * with « Annuler »), the panel at the right to open or create one — the
 * card being created drawn on the board as it is typed.
 */
export function useDeadlinePlanche({
  projectId,
  deadlines,
  release,
}: {
  projectId: string;
  deadlines: PlancheDeadline[];
  release: string | null;
}) {
  const base: BoardItem[] = deadlineCards(deadlines, release);
  const [items, shift] = useOptimistic(
    base,
    (current, to: { key: string; offset: number }) =>
      current.map((i) => (i.key === to.key ? { ...i, offset: to.offset } : i)),
  );
  const [, start] = useTransition();
  const [panel, setPanel] = useState<DeadlinePanelState>(null);
  const [draft, setDraft] = useState<DeadlineDraft | null>(null);
  const [notice, setNotice] = useState<{ text: string; undo: () => void }>();

  const write = (d: PlancheDeadline, offset: number) => {
    const when = movedDeadline(d, offset, release);
    if (!when) return Promise.resolve(false);
    return updateDeadline(projectId, d.id, {
      kind: d.kind as "other",
      label: d.label ?? "",
      dueDate: when.dueDate,
      offsetDays: when.offsetDays,
      confidence: d.confidence === "estimated" ? "estimated" : "firm",
    }).then((r) => r.ok);
  };

  const move = (item: BoardItem, to: BoardMove, undoing = false) => {
    const d = deadlines.find((x) => x.id === item.key);
    if (!d || item.offset === null) return;
    // A deadline keeps a day: « À dater » is not a place for it.
    if (to.offset === null) return toast.info(t.keepsDay);
    const from = item.offset;
    const offset = to.offset;
    start(async () => {
      shift({ key: item.key, offset });
      const ok = await write(d, offset);
      if (!ok) return void toast.error(t.failed);
      if (undoing) return setNotice(undefined);
      const day = dayOf(release, offset);
      setNotice({
        text: t.moved(planche.when(offset, day ? shortWeekday(day) : null)),
        undo: () => move({ ...item, offset }, { ...to, offset: from }, true),
      });
    });
  };

  const draftCard: BoardItem | null =
    panel?.id === DRAFT && draft
      ? {
          key: DRAFT,
          name: draft.name || t.newTitle,
          type: draft.kind,
          lane: DEADLINE_LANE,
          offset:
            draft.offsetDays ??
            (draft.date && release ? dayOffset(draft.date, release) : null),
          movable: false,
          draft: true,
        }
      : null;

  return {
    items: draftCard ? [...items, draftCard] : items,
    move,
    panel,
    opened:
      panel && panel.id !== DRAFT
        ? (deadlines.find((d) => d.id === panel.id) ?? null)
        : null,
    selectedKey: panel?.id ?? null,
    returnFocusId: panel && panel.id !== DRAFT ? cardId(panel.id) : null,
    open: (item: BoardItem) => item.key !== DRAFT && setPanel({ id: item.key }),
    startNew: () => {
      setDraft(null);
      setPanel({ id: DRAFT });
    },
    setDraft,
    close: () => {
      setPanel(null);
      setDraft(null);
    },
    notice,
    undoNotice: () => {
      notice?.undo();
      setNotice(undefined);
    },
  };
}
