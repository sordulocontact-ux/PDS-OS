"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  AddActionMenu,
  PushTitleMenu,
} from "@/components/marketing/plan/push-title-menu";
import { OtherActionDialog } from "@/components/marketing/plan/other-action-dialog";
import { useAddAction } from "@/components/marketing/plan/use-add-action";
import { MARKETING_KINDS } from "@/components/marketing/planche/type-icons";
import { usePlancheMoves } from "@/components/marketing/planche/use-planche-moves";
import { BoardNotice } from "@/components/ui/planche/board-notice";
import type {
  BoardItem,
  BoardLane,
  BoardMove,
} from "@/components/ui/planche/model";
import { PlancheBoard } from "@/components/ui/planche/planche-board";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { moveMarketingAction } from "@/lib/marketing/actions/gestures";
import type { ActionTitle } from "@/lib/marketing/actions/types";
import { endAfter } from "@/lib/marketing/planche/types";
import type { BoardView } from "@/lib/ui/planche/view";

const t = marketingPlanche;

export type ActionRef = {
  kind: "deliverable" | "lever";
  id: string;
  // Set in a collective: written back as is, whatever the row.
  releaseId?: string | null;
};

/**
 * The rétroplanning of the Marketing page on the Planche. For whoever reads,
 * each card opens its action's page. For the project's owner once the
 * Stratégie is validated (decision of 05/12/2026), a card she may move —
 * one written in the Brief as a deliverable or a lever — is dragged or
 * moved by the arrows, and opens its action as any other (Sacha 17/12/2026:
 * its date by hand is at the head of its page, ActionDateMenu);
 * « Déplacée à J-12 · Annuler » after a
 * move, a period dragged as a block or stretched by its grips. In a
 * collective (PDS Mic) a card stays in its row, and she adds there an action
 * for the whole show (« + » beside its name) or pushes a title (under the
 * rows). Removing or changing a budget stays a revision of the Brief.
 */
export function MarketingPlanche({
  projectId,
  lanes,
  items: base,
  refs,
  today,
  view,
  canMove,
  collective,
  titles,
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
  collective: boolean;
  // A collective's titles that may be pushed.
  titles: ActionTitle[];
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
      ref.releaseId !== undefined
        ? ref.releaseId
        : to.lane === "project"
          ? null
          : to.lane,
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
  const adding = useAddAction(projectId);
  // « Autre » waiting for its name (title null: for the whole show).
  const [naming, setNaming] = useState<{ title: ActionTitle | null } | null>(
    null,
  );
  const canAdd = canMove && collective;
  const shownLanes = canAdd
    ? lanes.map((lane, i) =>
        i === 0
          ? {
              ...lane,
              action: (
                <AddActionMenu
                  pending={adding.pending}
                  onPick={(type) =>
                    type === "other"
                      ? setNaming({ title: null })
                      : adding.add(
                          {
                            type,
                            name: t.types[type].name,
                            titleId: null,
                          },
                          null,
                        )
                  }
                />
              ),
            }
          : lane,
      )
    : lanes;
  const open = (item: BoardItem) => {
    const href = hrefs[item.key];
    if (href) router.push(href);
  };
  return (
    <>
      <PlancheBoard
        title={t.title}
        kinds={MARKETING_KINDS}
        lanes={shownLanes}
        items={moves.items}
        keepLane={collective}
        laneFooter={
          canAdd && titles.length > 0 ? (
            <PushTitleMenu
              titles={titles}
              pending={adding.pending}
              onPick={(type, title) =>
                type === "other"
                  ? setNaming({ title })
                  : adding.add(
                      {
                        type,
                        name: t.collective.pushTypes[type],
                        titleId: title.id,
                      },
                      title.name,
                    )
              }
            />
          ) : undefined
        }
        today={today}
        listBelowSm
        view={view}
        onOpen={canMove ? open : undefined}
        onMove={
          canMove
            ? (item, to) => {
                adding.clear();
                moves.move(item, to);
              }
            : undefined
        }
        notice={
          // The last gesture said: a card moved, or an action added.
          adding.error ? (
            <FormMessage kind="error">{adding.error}</FormMessage>
          ) : adding.notice ? (
            <BoardNotice text={adding.notice} onUndo={adding.undo} />
          ) : (
            moves.notice && (
              <BoardNotice text={moves.notice} onUndo={moves.undoNotice} />
            )
          )
        }
      />
      <OtherActionDialog
        open={naming !== null}
        onClose={() => setNaming(null)}
        onSubmit={(name) => {
          const title = naming?.title ?? null;
          setNaming(null);
          adding.add(
            { type: "other", name, titleId: title?.id ?? null },
            title?.name ?? null,
          );
        }}
      />
    </>
  );
}
