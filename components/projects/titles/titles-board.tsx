"use client";

import { useState, type ReactNode } from "react";

import {
  DealsEditSelection,
  type DealsEditSetup,
} from "@/components/deals/deals-edit-selection";
import { IconDisc } from "@/components/icons";
import { ArtistName } from "@/components/projects/titles/board-artist-cell";
import { BoardCards } from "@/components/projects/titles/board-cards";
import { boardColumns } from "@/components/projects/titles/board-columns";
import {
  BoardRowMenu,
  rowNudges,
  rowPlansCall,
} from "@/components/projects/titles/board-row-menu";
import {
  boardRowsOf,
  creditOf,
  invitedOnOf,
  moveTargetsOf,
  rowAlerts,
  dealEditable,
  variedRoles,
  type BoardContext,
  type BoardLinks,
  type BoardRow,
} from "@/components/projects/titles/board-rows";
import {
  BoardSelectAll,
  BoardSelectBox,
} from "@/components/projects/titles/board-select";
import { BoardTable } from "@/components/projects/titles/board-table";
import { TitleArtistSheet } from "@/components/projects/titles/title-artist-sheet";
import {
  TitleDialogs,
  type TitleDialog,
} from "@/components/projects/titles/title-dialogs";
import type { ArtistChoices } from "@/components/projects/titles/title-forms";
import { TitlesFilter } from "@/components/projects/titles/titles-filter";
import { EmptyNote, EmptyState } from "@/components/shell/empty-state";
import { TableSortProvider } from "@/components/ui/table-sort";
import { useSheetRow } from "@/components/ui/use-sheet-row";
import { todayInParis } from "@/lib/contracts/types";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import type { ContactState, TitleRecap } from "@/lib/projects/recap-rules";
import {
  NO_TITLE_STEPS,
  type TitleSteps,
} from "@/lib/projects/title-lines-steps-rules";

export type {
  BoardLinks,
  TitleDepositLink,
} from "@/components/projects/titles/board-rows";

const fr = { projectTitles };

/** The columns with nothing to say on any row, left out of the table. */
function emptyColumns(rows: BoardRow[]): string[] {
  const filled: Record<string, (row: BoardRow) => unknown> = {
    contact: (r) => r.participation?.recap.contact?.name,
    phone: (r) =>
      r.participation?.recap.contact?.phone ??
      r.participation?.recap.contact?.hidden,
    rate: (r) => r.participation?.recap.accord?.rate,
    beatmaker: (r) => r.title.recap.beatmakers.length,
    note: (r) => r.participation?.recap.note,
  };
  return Object.keys(filled).filter((key) => !rows.some(filled[key]));
}

/**
 * « Titres » of a collective project, where it opens (Ibé 09/12/2026, D9:
 * « tous les titres alignés et où ça en est sur chaque point »), the team's
 * Excel (retours d'Ibé du 18/11/2026; Maël 22/11/2026: « une ligne, ça soit
 * un artiste »): Artiste (the name alone, its alerts' icon), then one fact a
 * column with the title's five steps in the path's order — Rôle (when they
 * differ), Titre, Statut, Contact, Téléphone, Négociation, Taux, Fiche,
 * Contrat, Son, Déclaration, Sortie label, Distribution, Beatmaker, Notes
 * (board-columns.tsx; whole Excel back on 16/12/2026, the 11/12 cut to the
 * five steps was too small). Every state a dot and its word, a step late
 * says its date under it in the overdue ink, nothing edited in a cell: the
 * artist's name opens its side sheet (TitleArtistSheet), where everything is
 * read in full and changed; « ⋯ » keeps the row's quick gestures (« Caler le
 * call », « Relancer » a late row…). Wider than the page, the table scrolls
 * inside its frame, Artiste kept on the left. The filter keeps the artists
 * of some statuses; the abandoned titles come last, under « Abandonnés ». On
 * a phone, a card a row (BoardCards).
 */
export function TitlesBoard({
  projectId,
  recap,
  canManage,
  artists,
  masterOptions = {},
  links,
  notes = true,
  today = todayInParis(new Date()),
  views,
  aside,
  transmit = null,
  steps = NO_TITLE_STEPS,
}: {
  projectId: string;
  recap: TitleRecap;
  canManage: boolean;
  artists: ArtistChoices;
  // The Catalogue's titles not in the project yet (« Rattacher un titre du
  // Catalogue », lot 7): id → « Titre · Artistes ».
  masterOptions?: Record<string, string>;
  links: BoardLinks;
  // The artists' notes, read and written; none on an overview.
  notes?: boolean;
  // Paris's day, read by the server (a waiver's due date, lot 12).
  today?: string;
  // « Par titre / Par artiste » (TitlesViewsSwitch): the filter button
  // sits beside them, on one line (Sacha 27/11/2026).
  views?: ReactNode;
  // At the end of that line: the PDS MIC's shoot and deadlines.
  aside?: ReactNode;
  // « Transmettre au business manager » (PDS MIC): the artists in play are
  // ticked; null: not offered to the reader.
  transmit?: DealsEditSetup | null;
  // The deadlines, sessions and Déclaration of the steps (loadTitleSteps).
  steps?: TitleSteps;
}) {
  const t = fr.projectTitles.board;
  const [filter, setFilter] = useState<ContactState[]>([]);
  // A title's modal opened from a row's « ⋯ » (the sheet has its own).
  const [titleDialog, setTitleDialog] = useState<{
    titleId: string;
    dialog: TitleDialog;
  } | null>(null);
  const { live, abandoned } = boardRowsOf(recap, filter);
  const rows = [...live, ...abandoned];
  const [sheet, setSheet] = useSheetRow(rows.map((row) => row.id));

  const head = (
    <TitlesFilter
      views={views}
      aside={aside}
      recap={recap}
      filter={filter}
      onFilter={setFilter}
    />
  );
  if (recap.titles.length === 0)
    return (
      <div className="flex flex-col gap-[var(--stack-loose)]">
        {head}
        <EmptyState
          icon={IconDisc}
          title={t.empty.title}
          body={canManage ? t.empty.body : t.empty.readOnly}
        />
      </div>
    );

  const ctx: BoardContext = {
    projectId,
    links,
    canManage,
    canReadLegal: recap.canReadLegal,
    canEditNetwork: recap.canEditNetwork,
    call: recap.call,
    notes,
    today,
    steps,
  };
  const columns = boardColumns({
    recap,
    projectId,
    links,
    steps,
    roles: variedRoles(recap),
    notes,
    today,
    hidden: emptyColumns(rows),
    onAttach:
      canManage && Object.keys(masterOptions).length > 0
        ? (row) => setTitleDialog({ titleId: row.title.id, dialog: "attach" })
        : undefined,
  });
  const invitedOn = invitedOnOf(recap);
  // « Déplacer sur un son », for a guest on a title « à nommer ».
  const moveOf = moveTargetsOf(recap);
  // « ⋯ » for whoever writes the titles or may « Caler le call » on a row
  // (none for a reader: no empty column on the right); « Relancer » is the
  // owner's, who has « ⋯ » already.
  const withMenu =
    canManage || rows.some((row) => rowPlansCall(row, recap.call));
  const artist = (row: BoardRow) => (
    <ArtistName
      row={row}
      alerts={rowAlerts(row, ctx)}
      onOpen={() => setSheet(rows.indexOf(row))}
    />
  );
  const menu = withMenu
    ? (row: BoardRow) => (
        <BoardRowMenu
          projectId={projectId}
          row={row}
          canManage={canManage}
          call={recap.call}
          onTitleDialog={(dialog) =>
            setTitleDialog({ titleId: row.title.id, dialog })
          }
          move={canManage ? moveOf(row) : null}
          nudge={rowNudges(row, ctx)}
        />
      )
    : null;
  const abandonedHead = (
    <>
      {t.abandonedGroup}
      <span className="ml-1.5 font-medium text-[color:var(--text-tertiary)]">
        {new Set(abandoned.map((row) => row.title.id)).size}
      </span>
    </>
  );
  // « Modifier les deals »: a checkbox before each name, once one artist
  // at least may change (no empty column of boxes otherwise).
  const selecting =
    transmit !== null &&
    recap.titles.some((title) =>
      title.participations.some((participation) =>
        dealEditable({ id: participation.id, title, participation }),
      ),
    );
  const select = selecting
    ? (row: BoardRow) => <BoardSelectBox row={row} />
    : null;
  const parts = {
    live,
    abandoned,
    columns,
    artist,
    menu,
    abandonedHead,
    select,
  };
  const dialogTitle = titleDialog
    ? recap.titles.find((title) => title.id === titleDialog.titleId)
    : undefined;

  // The table from 640 px of board, else its cards (a phone, Maël
  // 23/11/2026): both written, the board's width shows one (container
  // query), so that nothing jumps at load. One sort for the table and the
  // sheet: ↑ ↓ follow the rows as shown.
  const board = (
    <div className="flex flex-col gap-[var(--stack-loose)]">
      {head}
      <div className="@container/board">
        {rows.length === 0 ? (
          <EmptyNote>{fr.projectTitles.recap.filteredEmpty}</EmptyNote>
        ) : (
          <TableSortProvider>
            <div className="hidden @min-[40rem]/board:block">
              <BoardTable
                {...parts}
                selectAll={selecting ? <BoardSelectAll /> : undefined}
              />
            </div>
            <div className="@min-[40rem]/board:hidden">
              <BoardCards {...parts} />
            </div>
            <TitleArtistSheet
              rows={rows}
              index={sheet}
              onClose={() => setSheet(null)}
              onMove={setSheet}
              ctx={ctx}
              artists={artists}
              invitedOn={invitedOn}
              moveOf={canManage ? moveOf : undefined}
              masterOptions={masterOptions}
            />
          </TableSortProvider>
        )}
      </div>
      {dialogTitle && titleDialog && (
        <TitleDialogs
          projectId={projectId}
          title={dialogTitle}
          label={dialogTitle.recap.label}
          artists={artists}
          invitedOn={invitedOn(dialogTitle.id)}
          masterOptions={masterOptions}
          canManage={canManage}
          credit={creditOf(dialogTitle)}
          dialog={titleDialog.dialog}
          onDialog={(dialog) =>
            setTitleDialog(dialog ? { ...titleDialog, dialog } : null)
          }
        />
      )}
    </div>
  );
  return transmit ? (
    <DealsEditSelection projectId={projectId} setup={transmit}>
      {board}
    </DealsEditSelection>
  ) : (
    board
  );
}
