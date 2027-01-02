"use client";

import { useState, useTransition } from "react";

import type {
  PanelState,
  PanelValues,
} from "@/components/marketing/planche/action-panel";
import type { BoardItem, BoardMove } from "@/components/ui/planche/model";
import { cardId } from "@/components/ui/planche/planche-board";
import { toast } from "@/components/ui/toast";
import { usePlancheMoves } from "@/components/marketing/planche/use-planche-moves";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import {
  DEFAULT_TIMING,
  type PlancheType,
} from "@/lib/marketing/planche/types";
import { todayInParis } from "@/lib/insights/dates";
import { bornDays } from "@/lib/marketing/actions/born";
import { titledName } from "@/lib/marketing/actions/types";
import {
  moveBriefAction,
  removeBriefAction,
  restoreBriefAction,
  saveBriefAction,
  type BriefRowInput,
} from "@/lib/marketing/strategy/actions";
import type { BriefRow } from "@/lib/marketing/strategy/brief-data";
import type { WriteResult } from "@/lib/utils/write-result";

const t = marketingPlanche;

type Release = { id: string | null; name: string; date: string | null };

export const laneKey = (id: string | null) => id ?? "project";
export const rowKey = (r: BriefRow) => `${r.ref.kind}-${r.ref.id}`;
const DRAFT = "draft";

/** The Brief's rows as cards of the Planche (written, or read: BriefPlanningRead). */
export const briefItems = (rows: BriefRow[], editable: boolean): BoardItem[] =>
  rows.map((r) => ({
    key: rowKey(r),
    name: titledName(r.name, r.titleName),
    type: r.type,
    lane: laneKey(r.releaseId),
    offset: r.offsetDays,
    // Its sort by its shape, a period to its end (12/12/2026).
    timing: r.timing,
    end: r.endOffsetDays,
    movable: editable && r.ref.kind !== "proposal",
    proposal: r.ref.kind === "proposal",
  }));

const centsOf = (budget: string) => {
  if (budget.trim() === "") return null;
  const n = Math.round(Number(budget) * 100);
  return Number.isFinite(n) ? Math.max(0, n) : null;
};

/**
 * What the Brief's Planche holds (the board is common, components/marketing
 * /planche/): its cards from the Brief's rows, a move shown at once while it
 * is written (« Déplacée à J-12 · Annuler »; refused, the card goes back and
 * the error says why), the panel of an action, and the action being created
 * shown on the board as it is filled (Sacha 04/12/2026), written only at
 * « Enregistrer ».
 */
export function useBriefPlanche({
  projectId,
  rows,
  releases,
  editable,
}: {
  projectId: string;
  rows: BriefRow[];
  releases: Release[];
  editable: boolean;
}) {
  const base = briefItems(rows, editable);
  const [removing, startRemove] = useTransition();
  const [panel, setPanel] = useState<PanelState | null>(null);
  const saving = useWriteSubmit(() => setPanel(null), t.saved);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const setError = (e: string | null) => {
    setRemoveError(e);
    saving.setError(e);
  };
  const rowOf = (key: string) => rows.find((r) => rowKey(r) === key);
  const releaseOf = (lane: string) =>
    releases.find((r) => laneKey(r.id) === lane) ?? releases[0];

  const write = (row: BriefRow, to: BoardMove): Promise<WriteResult> => {
    const releaseId = releaseOf(to.lane)?.id ?? null;
    if (row.ref.kind === "deliverable" || row.ref.kind === "lever")
      return moveBriefAction(
        projectId,
        { kind: row.ref.kind, id: row.ref.id },
        releaseId,
        to.offset,
        { kind: row.timing, end: to.end ?? null },
      );
    return saveBriefAction(projectId, {
      ref: { kind: row.ref.kind, id: row.ref.id },
      name: row.name,
      type: row.type,
      releaseId,
      // A need or a proposal dropped on the frieze is born there: its day
      // computed from where it fell, today at the earliest.
      ...born(to),
      timing: row.timing,
      budgetCents: null,
    });
  };

  /** An unwritten action's days on the lane it goes to (born.ts). */
  function born(to: {
    lane: string;
    offset: number | null;
    end?: number | null;
  }) {
    const days = bornDays(
      { offset: to.offset, end: to.end ?? null },
      releaseOf(to.lane)?.date ?? null,
      todayInParis(),
    );
    return { offsetDays: days.offset, endOffsetDays: days.end };
  }

  const lanes = releases.map((r) => ({
    key: laneKey(r.id),
    name: r.name,
    date: r.date,
  }));
  const {
    items,
    move: moveItem,
    notice,
    undoNotice,
  } = usePlancheMoves({
    base,
    lanes,
    write: (item, to) => {
      const row = rowOf(item.key);
      return row
        ? write(row, to)
        : Promise.resolve({ ok: false as const, error: "" });
    },
    quiet: (item) => rowOf(item.key)?.ref.kind === "need",
  });
  const move = (item: BoardItem, to: BoardMove) => {
    if (!editable) return;
    // The action being created moves as any other (Sacha 17/12/2026): its
    // panel takes the new day, written at « Enregistrer ».
    if (item.key === DRAFT) {
      const days = born(to);
      return change({
        lane: to.lane,
        offset: days.offsetDays,
        ...(to.end !== undefined && { end: days.endOffsetDays }),
      });
    }
    if (!rowOf(item.key)) return;
    moveItem(item, to);
  };

  const valuesOf = (r: BriefRow): PanelValues => ({
    type: r.type,
    name: r.name,
    lane: laneKey(r.releaseId),
    offset: r.offsetDays,
    budget: r.budgetCents > 0 ? String(r.budgetCents / 100) : "",
    timing: r.timing,
    end: r.endOffsetDays,
  });

  const open = (item: BoardItem) => {
    const r = rowOf(item.key);
    if (!r || !editable) return;
    setError(null);
    setPanel({
      step: "form",
      key: item.key,
      isNew: false,
      values: valuesOf(r),
      nameError: false,
      typeLocked: r.started,
      proposal: r.ref.kind === "proposal" ? (r.source ?? "") : null,
      removable: true,
      birth: r.ref.kind === "need" || r.ref.kind === "proposal",
    });
  };
  const startNew = () => {
    setError(null);
    setPanel({ step: "type" });
  };
  const chooseType = (type: PlancheType) =>
    setPanel({
      step: "form",
      key: DRAFT,
      isNew: true,
      values: {
        type,
        name: t.types[type].name,
        lane: laneKey(releases[0]?.id ?? null),
        offset: null,
        budget: "",
        timing: DEFAULT_TIMING[type],
        end: null,
      },
      nameError: false,
      typeLocked: false,
      proposal: null,
      removable: false,
      birth: true,
    });
  // A new action whose type changes takes the new type's sort, unless one
  // was chosen.
  const change = (next: Partial<PanelValues>) =>
    setPanel((p) => {
      if (p?.step !== "form") return p;
      const v = p.values;
      const follows =
        p.isNew &&
        next.type !== undefined &&
        next.timing === undefined &&
        v.timing === DEFAULT_TIMING[v.type];
      const timing = follows ? DEFAULT_TIMING[next.type as PlancheType] : null;
      // « Pour » changed on an unwritten action: its J-n now counts from
      // another release, so its computed day is brought to today.
      const days =
        p.birth && next.lane !== undefined && next.offset === undefined
          ? born({ lane: next.lane, offset: v.offset, end: v.end })
          : null;
      return {
        ...p,
        values: {
          ...v,
          ...next,
          ...(days && { offset: days.offsetDays, end: days.endOffsetDays }),
          ...(timing && {
            timing,
            end: timing === "period" ? v.end : null,
          }),
        },
        nameError: next.name !== undefined ? false : p.nameError,
      };
    });
  const close = () => setPanel(null);

  const save = () => {
    if (panel?.step !== "form") return;
    const v = panel.values;
    if (!v.name.trim()) return setPanel({ ...panel, nameError: true });
    const r = panel.isNew ? null : rowOf(panel.key);
    const input: BriefRowInput = {
      ref: r ? { kind: r.ref.kind, id: r.ref.id } : { kind: "new" },
      name: v.name,
      type: v.type,
      releaseId: releaseOf(v.lane)?.id ?? null,
      offsetDays: v.offset,
      timing: v.timing,
      endOffsetDays: v.end ?? null,
      budgetCents: centsOf(v.budget),
    };
    setRemoveError(null);
    saving.run(
      () => saveBriefAction(projectId, input),
      panel.isNew ? t.added : t.saved,
    );
  };

  const remove = () => {
    if (panel?.step !== "form" || panel.isNew) return;
    const r = rowOf(panel.key);
    if (!r) return;
    const ref = r.ref;
    setError(null);
    // An undo in the toast, so a transition of its own (as the moves).
    startRemove(async () => {
      const result = await removeBriefAction(projectId, ref);
      if (!result.ok) return setRemoveError(result.error);
      setPanel(null);
      if (ref.kind !== "deliverable" && ref.kind !== "lever")
        return void toast(ref.kind === "proposal" ? t.discarded : t.removed);
      const kind = ref.kind;
      const snapshot = {
        name: r.name,
        type: r.type,
        // As written, not the single row a collective shows.
        releaseId: r.releaseRowId,
        titleId: r.titleId,
        offsetDays: r.offsetDays,
        timing: r.timing,
        endOffsetDays: r.endOffsetDays,
        budgetCents: r.budgetCents > 0 ? r.budgetCents : null,
      };
      toast(t.removed, {
        action: {
          label: t.undo,
          onClick: () =>
            void restoreBriefAction(
              projectId,
              { kind, id: ref.id },
              snapshot,
            ).then((res) => !res.ok && toast.error(res.error)),
        },
      });
    });
  };

  // What the panel changes shows on its card at once; the action being
  // created is a dashed card, in « À dater » until it has a day.
  const form = panel?.step === "form" ? panel : null;
  const shown: BoardItem[] = items.map((i) =>
    form && !form.isNew && form.key === i.key
      ? {
          ...i,
          name: form.values.name.trim()
            ? titledName(
                form.values.name.trim(),
                rowOf(i.key)?.titleName ?? null,
              )
            : i.name,
          type: form.values.type,
          lane: form.values.lane,
          offset: form.values.offset,
          timing: form.values.timing ?? i.timing,
          end: form.values.end ?? null,
        }
      : i,
  );
  if (form?.isNew)
    shown.push({
      key: DRAFT,
      name: form.values.name.trim() || t.types[form.values.type].label,
      type: form.values.type,
      lane: form.values.lane,
      offset: form.values.offset,
      timing: form.values.timing,
      end: form.values.end ?? null,
      movable: true,
      draft: true,
    });

  return {
    items: shown,
    notice,
    undoNotice,
    panel,
    pending: saving.pending || removing,
    error: saving.error ?? removeError,
    selectedKey: form?.key ?? null,
    returnFocusId: form && !form.isNew ? cardId(form.key) : null,
    move,
    open,
    startNew,
    chooseType,
    change,
    close,
    save,
    remove,
  };
}
