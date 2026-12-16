"use client";

import { useState } from "react";

import {
  ActionPanel,
  type PanelState,
  type PanelValues,
} from "@/components/marketing/planche/action-panel";
import { MARKETING_KINDS } from "@/components/marketing/planche/type-icons";
import { usePlancheMoves } from "@/components/marketing/planche/use-planche-moves";
import { Button } from "@/components/ui/button";
import type {
  BoardItem,
  BoardLane,
  BoardMove,
} from "@/components/ui/planche/model";
import { cardId, PlancheBoard } from "@/components/ui/planche/planche-board";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { moveMarketingAction } from "@/lib/marketing/actions/gestures";
import {
  DEFAULT_TIMING,
  endAfter,
  type PlancheType,
  type TimingKind,
} from "@/lib/marketing/planche/types";
import type { BoardView } from "@/lib/ui/planche/view";

const t = marketingPlanche;

export type ActionRef = { kind: "deliverable" | "lever"; id: string };

/**
 * The rétroplanning of the Marketing page on the Planche. For whoever reads,
 * each card opens its action's page. For the project's owner once the
 * Stratégie is validated (decision of 05/12/2026), a card she may move —
 * one written in the Brief as a deliverable or a lever — is dragged, moved
 * by the arrows, or opened in the panel anchored at the right: its date and
 * its release, its sort and a period's end (12/12/2026), « Ouvrir
 * l'action » beside « Enregistrer »; « Déplacée à J-12 · Annuler » after a
 * move, a period dragged as a block or stretched by its grips. Adding, removing or changing a budget
 * stays a revision of the Brief.
 */
export function MarketingPlanche({
  projectId,
  lanes,
  items: base,
  refs,
  today,
  view,
  canMove,
}: {
  projectId: string;
  lanes: BoardLane[];
  items: BoardItem[];
  // What each card writes when moved (move_marketing_action); null: not
  // movable here (an activation or a Conception deliverable alone).
  refs: Record<string, ActionRef | null>;
  today: string;
  view: BoardView | null;
  canMove: boolean;
}) {
  const movable = (i: BoardItem) => canMove && !i.done && Boolean(refs[i.key]);
  const hrefs = Object.fromEntries(base.map((i) => [i.key, i.href ?? ""]));
  // A move on the board keeps its sort; the panel may change it.
  const write = (item: BoardItem, to: BoardMove, timing?: TimingKind) => {
    const ref = refs[item.key];
    if (!ref) return Promise.resolve({ ok: false as const, error: "" });
    const period = (timing ?? item.timing) === "period";
    return moveMarketingAction(
      projectId,
      ref,
      to.lane === "project" ? null : to.lane,
      to.offset,
      timing,
      period ? (to.end ?? endAfter(to.offset, null)) : null,
    );
  };
  const moves = usePlancheMoves({
    base: base.map((i) =>
      movable(i)
        ? { ...i, href: undefined, follow: true, movable: true }
        : { ...i, movable: false },
    ),
    lanes,
    write,
  });
  const [panel, setPanel] = useState<PanelState | null>(null);
  const saving = useWriteSubmit(() => setPanel(null), t.saved);
  const form = panel?.step === "form" ? panel : null;
  const open = (item: BoardItem) => {
    saving.setError(null);
    setPanel({
      step: "form",
      key: item.key,
      isNew: false,
      values: {
        type: item.type as PlancheType,
        name: item.name,
        lane: item.lane,
        offset: item.offset,
        budget: "",
        // Its sort is written here too (move_marketing_action).
        timing: item.timing ?? DEFAULT_TIMING[item.type as PlancheType],
        end: item.end ?? null,
      },
      nameError: false,
      typeLocked: true,
      proposal: null,
      removable: false,
    });
  };
  const change = (next: Partial<PanelValues>) =>
    setPanel((p) =>
      p?.step === "form" ? { ...p, values: { ...p.values, ...next } } : p,
    );
  const save = () => {
    if (!form) return;
    const item = moves.items.find((i) => i.key === form.key);
    if (!item) return;
    const v = form.values;
    saving.run(() =>
      write(item, { lane: v.lane, offset: v.offset, end: v.end }, v.timing),
    );
  };
  // What the panel changes shows on its card at once.
  const items = moves.items.map((i) =>
    form && form.key === i.key
      ? {
          ...i,
          lane: form.values.lane,
          offset: form.values.offset,
          timing: form.values.timing ?? i.timing,
          end: form.values.end ?? null,
        }
      : i,
  );
  return (
    <>
      <PlancheBoard
        title={t.title}
        kinds={MARKETING_KINDS}
        lanes={lanes}
        items={items}
        today={today}
        listBelowSm
        view={view}
        onOpen={canMove ? open : undefined}
        onMove={canMove ? moves.move : undefined}
        selectedKey={form?.key ?? null}
        notice={
          moves.notice && (
            <span
              role="status"
              className="flex items-center gap-2 text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]"
            >
              {moves.notice}
              <Button
                size="sm"
                variant="link"
                className="h-auto px-0"
                onClick={moves.undoNotice}
              >
                {t.undo}
              </Button>
            </span>
          )
        }
      />
      {canMove && (
        <ActionPanel
          state={panel}
          lanes={lanes}
          pending={saving.pending}
          error={saving.error}
          returnFocusId={form ? cardId(form.key) : null}
          onChange={change}
          onType={() => undefined}
          onSave={save}
          onRemove={() => undefined}
          onClose={() => setPanel(null)}
          dateOnly={form ? { href: hrefs[form.key] ?? "" } : undefined}
        />
      )}
    </>
  );
}
