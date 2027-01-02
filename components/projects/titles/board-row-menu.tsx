"use client";

import {
  creditOf,
  isActiveRow,
  type BoardContext,
  type BoardRow,
  type MoveTarget,
} from "@/components/projects/titles/board-rows";
import { plansCall } from "@/components/projects/titles/recap-edits";
import type { TitleDialog } from "@/components/projects/titles/title-dialogs";
import { TitleRowMenu } from "@/components/projects/titles/title-row-menu";
import { useTitleActions } from "@/components/projects/titles/use-title-actions";
import { RowActions } from "@/components/ui/row-actions";
import type { SharedNegotiationCall } from "@/lib/deals/negotiation-call-rules";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { isActiveParticipation } from "@/lib/projects/participation-rules";
import { titleHasSound } from "@/lib/projects/title-board-rules";
import {
  contractDue,
  negotiationNudge,
  nudgeable,
} from "@/lib/projects/title-lines-steps-rules";

const fr = { projectTitles };

/** Whether a row may « Caler le call » (its « ⋯ » and its side sheet
 * offer it): its artist agreed, no call planned, its title not abandoned. */
export const rowPlansCall = (
  row: BoardRow,
  call: SharedNegotiationCall | null,
) =>
  row.title.status !== "abandoned" &&
  row.participation?.recap.accord != null &&
  plansCall(call, row.participation.recap.accord);

/** Who a late row may « Relancer », for its owner and an artist in play
 * (Ibé 02/12 and 09/12/2026): the person, whose Contrat is late with
 * something to do (nudgeable, read in the Juridique); the negotiator,
 * whose Négociation is late (negotiationNudge). */
export type RowNudges = {
  person: boolean;
  negotiator: { dealId: string; name: string } | null;
};

export function rowNudges(
  row: BoardRow,
  ctx: Pick<BoardContext, "canManage" | "canReadLegal" | "steps" | "today">,
): RowNudges | null {
  const p = row.participation;
  if (!p || !ctx.canManage || !isActiveRow(row)) return null;
  const contract = p.recap.contract?.state ?? null;
  const person =
    ctx.canReadLegal &&
    nudgeable({
      contract,
      fiche: p.recap.fiche,
      due: contract
        ? contractDue(contract, ctx.steps.schedule, ctx.today)
        : null,
    });
  const negotiator = negotiationNudge(
    p.recap.accord,
    ctx.steps.schedule,
    ctx.today,
  );
  return person || negotiator ? { person, negotiator } : null;
}

/** The row's title id when its artist leaving it empties it: nobody else
 * in play, no sound. */
function emptiedBy({ title, participation }: BoardRow) {
  if (!participation || title.status === "abandoned") return null;
  const others = title.participations.some(
    (p) => p.id !== participation.id && isActiveParticipation(p.status),
  );
  return others || titleHasSound(title.masterState) ? null : title.id;
}

/**
 * « ⋯ » of a row (Maël 25/11/2026: no button in the table): « Caler le
 * call » when the row may plan it, « Relancer » when it is late
 * (`nudge`, rowNudges), the artist's gestures, then its title's
 * (`onTitleDialog` opens a title's modal, once for the board); a title
 * without an artist, its title's gestures alone. The same in the row's
 * side sheet, its bar.
 */
export function BoardRowMenu({
  projectId,
  row,
  canManage,
  call,
  onTitleDialog,
  move = null,
  nudge = null,
}: {
  projectId: string;
  row: BoardRow;
  canManage: boolean;
  call: SharedNegotiationCall | null;
  onTitleDialog: (dialog: TitleDialog) => void;
  // « Déplacer sur un son » (moveTargetsOf).
  move?: { targets: MoveTarget[]; alone: boolean } | null;
  // « Relancer » (rowNudges).
  nudge?: RowNudges | null;
}) {
  const { title, participation } = row;
  const label = title.recap.label;
  const titleActions = useTitleActions({
    projectId,
    title,
    canManage,
    onDialog: onTitleDialog,
  });
  if (!participation)
    return (
      <RowActions label={fr.projectTitles.menu(label)} actions={titleActions} />
    );
  return (
    <TitleRowMenu
      projectId={projectId}
      participation={participation}
      label={label}
      credit={creditOf(title)}
      // Its title abandoned: not edited (reactivate it first).
      canManage={canManage && title.status !== "abandoned"}
      call={rowPlansCall(row, call) ? call : null}
      titleActions={titleActions}
      move={move}
      nudge={nudge}
      empties={emptiedBy(row)}
    />
  );
}
