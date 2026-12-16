import type { ReactNode } from "react";

import {
  DistributionCell,
  TitleCell,
} from "@/components/projects/titles/board-cells";
import type {
  BoardLinks,
  BoardRow,
} from "@/components/projects/titles/board-rows";
import {
  ContractStepCell,
  DeclarationCell,
  NegotiationCell,
  SoundPill,
} from "@/components/projects/titles/board-step-cells";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import type { TitleRecap } from "@/lib/projects/recap-rules";
import {
  NO_TITLE_STEPS,
  type TitleSteps,
} from "@/lib/projects/title-lines-steps-rules";
import type { ColumnIcon } from "@/lib/ui/column-icons";

// The columns of « Titres » after Artiste (Ibé 09/12/2026, D9; Sacha
// 11/12/2026): the title, then its five steps in the path's order —
// Négociation, Contrat, Son, Déclaration, Distribution — each a dot and its
// word to its page (board-step-cells.tsx). Nothing else: the five steps are
// read at a glance, without scrolling, at 1280 px with both sidebars open
// (12/12/2026); Statut, Contact, Téléphone, Rôle, Notes, Taux, Fiche,
// Sortie and Beatmaker are read in the side sheet. Shared by the board's
// table and phone cards (TitlesBoard) and the compact recap
// (TitlesRecapCompact): the same cells, the same states. Each cell says one
// thing on one line; nothing is edited in a cell. No hook: rendered on the
// server too.

const fr = { projectTitles };

type Hide = "sm" | "md" | "lg" | "xl" | "2xl";

export type BoardColumn = {
  key: string;
  label: string;
  icon: ColumnIcon;
  // The compact recap only: hidden under a breakpoint.
  hideBelow?: Hide;
  // Shares what is left of the width (the compact recap's title).
  fill?: boolean;
  // Its width, on the head and each cell, wide enough for its head (icon,
  // label) never to be cut; its text cut instead. Literal classes: Tailwind
  // only generates what it reads in full.
  className: string;
  cell: (row: BoardRow) => ReactNode;
};

// The widths, padding included (border-box), computed for 1280 px with
// both sidebars open (12/12/2026): the board's frame is 932 px (1280 − 68 −
// 200 of sidebars − 2 × 40 of page margins), 930 inside its border, about
// 8 for the column rules. Artiste 132 (board-table.tsx) + Titre 128 +
// Négociation 124 + Contrat 108 + Son 132 + Déclaration 120 + Distribution
// 120 + « ⋯ » 56 = 920. Each head (16 px icon, 6 px gap, its word) fits;
// the cells' padding narrowed to 10 px a side (`px-2.5`), so that the
// longest usual states fit too (« Mix V2 à valider », « Négociation »).
// Rarer long ones (« Contractualisation », « À contresigner ») are cut by
// « … », whole on hover.
const W = {
  title: "px-2.5 w-32 min-w-32 max-w-32",
  negotiation: "px-2.5 w-31 min-w-31 max-w-31",
  contract: "px-2.5 w-27 min-w-27 max-w-27",
  sound: "px-2.5 w-33 min-w-33 max-w-33",
  declaration: "px-2.5 w-30 min-w-30 max-w-30",
  distribution: "px-2.5 w-30 min-w-30 max-w-30",
} as const;

// The names of the compact recap (Artiste, Titre) share what is left, cut
// rather than widening the table (`max-w-0`), never narrower than a name.
export const NAME_COLUMN = "min-w-36 max-w-0";

/**
 * The columns after Artiste, as the reader may read them. The board: Titre;
 * Négociation when the reader sees deals; Contrat with manage_legal; Son;
 * Déclaration once the steps carry it (manage_legal and a Juridique,
 * `steps.declaration`); Distribution once the project has the workflow
 * (`links.distribution`). The compact recap (`compact`): Titre (none on a title's page,
 * `title` false), Négociation, Contrat, Son, hidden under a breakpoint.
 */
export function boardColumns({
  recap,
  projectId,
  links,
  steps = NO_TITLE_STEPS,
  title = true,
  compact = false,
  today,
}: {
  recap: Pick<TitleRecap, "dealReach" | "canReadLegal">;
  projectId: string;
  links: BoardLinks;
  // The deadlines, sessions and Déclaration of the steps (loadTitleSteps).
  steps?: TitleSteps;
  title?: boolean;
  compact?: boolean;
  // Paris's day: a step's date limit passed.
  today: string;
}): BoardColumn[] {
  const c = fr.projectTitles.recap.columns;
  const s = fr.projectTitles.board.steps;
  const deals = recap.dealReach !== "none";
  const legal = recap.canReadLegal;
  const board = !compact;
  const columns: (BoardColumn | false)[] = [
    title && {
      key: "title",
      label: c.title,
      icon: "master",
      hideBelow: compact ? "md" : undefined,
      fill: compact,
      className: compact ? NAME_COLUMN : W.title,
      cell: (row) => (
        <TitleCell row={row} projectId={projectId} links={links} />
      ),
    },
    deals && {
      key: "negotiation",
      label: s.negotiation,
      icon: "deal",
      className: W.negotiation,
      cell: (row) => <NegotiationCell row={row} steps={steps} today={today} />,
    },
    legal && {
      key: "contract",
      label: s.contract,
      icon: "contract",
      hideBelow: compact ? "lg" : undefined,
      className: W.contract,
      cell: (row) => <ContractStepCell row={row} steps={steps} today={today} />,
    },
    {
      key: "sound",
      label: s.sound,
      icon: "audio",
      hideBelow: compact ? "xl" : undefined,
      className: W.sound,
      cell: (row) => <SoundPill row={row} links={links} steps={steps} />,
    },
    board &&
      steps.declaration !== null && {
        key: "declaration",
        label: s.declaration,
        icon: "decision",
        className: W.declaration,
        cell: (row) => <DeclarationCell row={row} steps={steps} />,
      },
    board &&
      links.distribution !== null && {
        key: "distribution",
        label: s.distribution,
        icon: "distribution",
        className: W.distribution,
        cell: (row) => <DistributionCell row={row} links={links} />,
      },
  ];
  return columns.filter((column) => column !== false);
}
