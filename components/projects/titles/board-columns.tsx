import type { ReactNode } from "react";

import {
  DistributionCell,
  Empty,
  ReleaseCell,
  SECONDARY,
  Text,
  TitleCell,
} from "@/components/projects/titles/board-cells";
import type {
  BoardLinks,
  BoardRow,
} from "@/components/projects/titles/board-rows";
import {
  ContactStatePill,
  FichePill,
  muted,
} from "@/components/projects/titles/recap-facts";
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

// The columns of « Titres » after Artiste: the team's Excel (Ibé, Cast and
// CONTRATS tabs) with the title's five steps in the path's order (Ibé
// 09/12/2026, D9). Back to the whole Excel on 16/12/2026 (Sacha: « il est
// trop petit comparé à celui d'Ibé »; the 11/12 cut to Artiste, Titre and
// the five steps left too little to read): Rôle (when they differ), Titre,
// Statut (only without the deals), Contact, Téléphone, Négociation, Taux, Fiche, Contrat, Son,
// Déclaration, Sortie label, Distribution, Beatmaker, Notes. Wider than the page,
// the table scrolls inside its frame (Artiste and « ⋯ » kept in sight). Each
// step is a dot and its word to its page (board-step-cells.tsx). Shared by
// the board's table and phone cards (TitlesBoard) and the compact recap
// (TitlesRecapCompact, which keeps Titre and the three first steps): the
// same cells, the same states. Each cell says one thing on one line; nothing
// is edited in a cell (the side sheet does). No hook: rendered on the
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

// The widths, padding included (border-box), wide enough for the head (16 px
// icon, 6 px gap, its word) never to be cut; the text is cut by « … »
// instead, whole on hover. Literal classes: Tailwind only generates what it
// reads in full.
const W = {
  role: "px-2.5 w-32 min-w-32 max-w-32",
  title: "px-2.5 w-48 min-w-48 max-w-48",
  status: "px-2.5 w-36 min-w-36 max-w-36",
  contact: "px-2.5 w-44 min-w-44 max-w-44",
  phone: "px-2.5 w-40 min-w-40 max-w-40",
  negotiation: "px-2.5 w-40 min-w-40 max-w-40",
  rate: "px-2.5 w-28 min-w-28 max-w-28",
  fiche: "px-2.5 w-36 min-w-36 max-w-36",
  contract: "px-2.5 w-32 min-w-32 max-w-32",
  sound: "px-2.5 w-36 min-w-36 max-w-36",
  declaration: "px-2.5 w-36 min-w-36 max-w-36",
  release: "px-2.5 w-32 min-w-32 max-w-32",
  distribution: "px-2.5 w-36 min-w-36 max-w-36",
  beatmaker: "px-2.5 w-44 min-w-44 max-w-44",
  note: "px-2.5 w-64 min-w-64 max-w-64",
} as const;

// The names of the compact recap (Artiste, Titre) share what is left, cut
// rather than widening the table (`max-w-0`), never narrower than a name.
export const NAME_COLUMN = "min-w-36 max-w-0";

/**
 * The columns after Artiste, as the reader may read them. The board: Rôle
 * when the rows do not all have the same (`roles`); Titre; Statut; Contact;
 * Téléphone; Négociation and Taux when the reader sees deals; Fiche and
 * Contrat with manage_legal; Son; Déclaration once the steps carry it
 * (manage_legal and a Juridique, `steps.declaration`); Sortie; Distribution
 * once the project has the workflow (`links.distribution`); Beatmaker;
 * Notes (`notes`). The compact recap (`compact`): Titre (none on a title's
 * page, `title` false), Négociation, Contrat, Son, hidden under a
 * breakpoint.
 */
export function boardColumns({
  recap,
  projectId,
  links,
  steps = NO_TITLE_STEPS,
  roles = false,
  notes = false,
  title = true,
  compact = false,
  today,
  hidden = [],
  onAttach,
}: {
  recap: Pick<TitleRecap, "dealReach" | "canReadLegal">;
  projectId: string;
  links: BoardLinks;
  // The deadlines, sessions and Déclaration of the steps (loadTitleSteps).
  steps?: TitleSteps;
  roles?: boolean;
  notes?: boolean;
  title?: boolean;
  compact?: boolean;
  // Paris's day: a step's date limit passed.
  today: string;
  // Keys of the columns left out: empty on every row.
  hidden?: string[];
  // « Rattacher un titre du Catalogue » on a title still to be named.
  onAttach?: (row: BoardRow) => void;
}): BoardColumn[] {
  const c = fr.projectTitles.recap.columns;
  const s = fr.projectTitles.board.steps;
  const lines = fr.projectTitles.board.sheet.lines;
  const t = fr.projectTitles;
  const deals = recap.dealReach !== "none";
  const legal = recap.canReadLegal;
  const board = !compact;
  const columns: (BoardColumn | false)[] = [
    board &&
      roles && {
        key: "role",
        label: c.role,
        icon: "role",
        className: W.role,
        cell: ({ participation: p }) => (
          <Text className={SECONDARY}>
            {p && t.participations.roles[p.role]}
          </Text>
        ),
      },
    title && {
      key: "title",
      label: c.title,
      icon: "master",
      hideBelow: compact ? "md" : undefined,
      fill: compact,
      className: compact ? NAME_COLUMN : W.title,
      cell: (row) => (
        <TitleCell
          row={row}
          projectId={projectId}
          links={links}
          onAttach={onAttach}
        />
      ),
    },
    // Said by Négociation when the reader sees the deals.
    board &&
      !deals && {
        key: "status",
        label: c.status,
        icon: "status",
        className: W.status,
        cell: ({ participation: p }) =>
          p ? <ContactStatePill status={p.status} /> : <Empty />,
      },
    board && {
      key: "contact",
      label: c.contact,
      icon: "contact",
      className: W.contact,
      cell: ({ participation: p }) => <Text>{p?.recap.contact?.name}</Text>,
    },
    board && {
      key: "phone",
      label: c.phone,
      icon: "phone",
      className: W.phone,
      cell: ({ participation: p }) =>
        p?.recap.contact?.hidden ? (
          <Text className={muted}>{t.recap.contact.hidden}</Text>
        ) : (
          <Text className={SECONDARY}>{p?.recap.contact?.phone}</Text>
        ),
    },
    deals && {
      key: "negotiation",
      label: s.negotiation,
      icon: "deal",
      className: W.negotiation,
      cell: (row) => <NegotiationCell row={row} steps={steps} today={today} />,
    },
    deals &&
      board && {
        key: "rate",
        label: lines.rate,
        icon: "rate",
        className: W.rate,
        cell: ({ participation: p }) => (
          <Text className={SECONDARY}>{p?.recap.accord?.rate}</Text>
        ),
      },
    board &&
      legal && {
        key: "fiche",
        label: lines.fiche,
        icon: "fiche",
        className: W.fiche,
        cell: ({ participation: p }) =>
          p?.recap.fiche ? (
            <FichePill fiche={p.recap.fiche} name={p.artist.name} />
          ) : (
            <Empty />
          ),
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
    board && {
      key: "release",
      label: c.release,
      icon: "release",
      className: W.release,
      cell: (row) => <ReleaseCell row={row} />,
    },
    board &&
      links.distribution !== null && {
        key: "distribution",
        label: s.distribution,
        icon: "distribution",
        className: W.distribution,
        cell: (row) => <DistributionCell row={row} links={links} />,
      },
    board && {
      key: "beatmaker",
      label: lines.beatmaker,
      icon: "people",
      className: W.beatmaker,
      cell: ({ title: tt }) => (
        <Text className={SECONDARY}>
          {tt.recap.beatmakers.map((person) => person.name).join(", ")}
        </Text>
      ),
    },
    board &&
      notes && {
        key: "note",
        label: c.note,
        icon: "note",
        className: W.note,
        cell: ({ participation: p }) => (
          <Text className={SECONDARY}>{p?.recap.note}</Text>
        ),
      },
  ];
  return columns.filter(
    (column) => column !== false && !hidden.includes(column.key),
  ) as BoardColumn[];
}
