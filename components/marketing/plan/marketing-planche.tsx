"use client";

import { useRouter } from "next/navigation";

import { MARKETING_KINDS } from "@/components/marketing/planche/type-icons";
import { usePlancheMoves } from "@/components/marketing/planche/use-planche-moves";
import { Button } from "@/components/ui/button";
import type {
  BoardItem,
  BoardLane,
  BoardMove,
} from "@/components/ui/planche/model";
import { PlancheBoard } from "@/components/ui/planche/planche-board";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { moveMarketingAction } from "@/lib/marketing/actions/gestures";
import { endAfter } from "@/lib/marketing/planche/types";
import type { BoardView } from "@/lib/ui/planche/view";

const t = marketingPlanche;

export type ActionRef = { kind: "deliverable" | "lever"; id: string };

/**
 * The rétroplanning of the Marketing page on the Planche. For whoever reads,
 * each card opens its action's page. For the project's owner once the
 * Stratégie is validated (decision of 05/12/2026), a card she may move —
 * one written in the Brief as a deliverable or a lever — is dragged or
 * moved by the arrows, and opens its action as any other (Sacha 17/12/2026:
 * its date by hand is in the « ⋯ » of its page, ActionDateMenu);
 * « Déplacée à J-12 · Annuler » after a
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
  // A move on the board keeps its sort.
  const write = (item: BoardItem, to: BoardMove) => {
    const ref = refs[item.key];
    if (!ref) return Promise.resolve({ ok: false as const, error: "" });
    const period = item.timing === "period";
    return moveMarketingAction(
      projectId,
      ref,
      to.lane === "project" ? null : to.lane,
      to.offset,
      undefined,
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
  // A card opens its action, the one it may move too (Sacha 17/12/2026: no
  // panel between, its date changes from the « ⋯ » of the action's page).
  const router = useRouter();
  const open = (item: BoardItem) => {
    const href = hrefs[item.key];
    if (href) router.push(href);
  };
  return (
    <>
      <PlancheBoard
        title={t.title}
        kinds={MARKETING_KINDS}
        lanes={lanes}
        items={moves.items}
        today={today}
        listBelowSm
        view={view}
        onOpen={canMove ? open : undefined}
        onMove={canMove ? moves.move : undefined}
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
    </>
  );
}
