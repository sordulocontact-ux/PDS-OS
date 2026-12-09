import { IconChevronDown } from "nucleo-sharp-essential";

import {
  Table,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  SortableHeadLabel,
  SortedTableBody,
  TableSortProvider,
} from "@/components/ui/table-sort";
import { OverflowHintArea } from "@/components/ui/overflow-hint";
import { ViewLink } from "@/components/ui/view-link";
import type { ColumnIcon } from "@/lib/ui/column-icons";
import { cn } from "@/lib/utils";

// DataTable: every table of the app, as a card like the home's lists and the
// Projets wireframe (Figma 90:4972): outlined, on the card surface, the header
// on a soft band, a hairline between rows, 16 px inside the frame. Fixed
// columns of 192 px (20 px gap) and a last column taking the rest. Built on
// the shadcn Table primitives. Inside a section card nothing is framed
// (docs/DESIGN.md, « Rien d'encadré dans une carte »): the table loses its
// frame, its band and its rules there, and only a hairline stays under the
// header.

type Hide = "sm" | "md" | "lg" | "xl" | "2xl";

// Literal classes: Tailwind only generates what it reads in full.
const hideBelow: Record<Hide, string> = {
  sm: "hidden sm:table-cell",
  md: "hidden md:table-cell",
  lg: "hidden lg:table-cell",
  xl: "hidden xl:table-cell",
  "2xl": "hidden 2xl:table-cell",
};

type ColumnProps = {
  // Hidden under this breakpoint (secondary columns on small screens).
  hideBelow?: Hide;
  // Takes the remaining width, shared with the other `fill` columns in
  // proportion to their content; other columns are 192 px.
  fill?: boolean;
  align?: "start" | "end";
};

const column = ({ hideBelow: hide, fill, align }: ColumnProps) =>
  cn(
    !fill && "w-48",
    // On a phone a long title is cut (`truncate`) instead of pushing the
    // amount out of the frame (Finance UX test, 16/11/2026).
    fill && "max-sm:w-full max-sm:max-w-0",
    hide && hideBelow[hide],
    // Its gap to the next column stays (« ValeurSource », 10/11/2026); the
    // last column's padding is the row's inset (ROW_INSET).
    align === "end" && "text-right",
  );

// Tabs above a table (or its empty state): see data-table-views.tsx.
export { DataTableViews } from "@/components/ui/data-table-views";

// Shown in a cell that has no value.
export const EMPTY_CELL = "—";

/**
 * A cell's text on one line, cut by « … » at the column's width (192 px):
 * a table grows a column to its longest text otherwise, cut or not (the
 * Réseau's « Métier ou activité », Sacha 24/11/2026). The whole text on
 * hover, as every cut text of a table (OverflowHintArea).
 */
export function DataTableText({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("block max-w-48 truncate", className)}>
      {children}
    </span>
  );
}

// `framed`: keeps its frame, band and inset inside a section card too. The
// pages outside a project (Catalogue, Sessions studio, Réseau) ask for it
// (Sacha, 06/11/2026); a project's pages keep the bare table for now.
// Without it the table is marked `table-flat` and its rows read that mark.
export function DataTable({
  children,
  framed = false,
}: {
  children: React.ReactNode;
  framed?: boolean;
}) {
  return (
    // A text cut by « … » shows whole on hover (Sacha 25/11/2026).
    <OverflowHintArea
      className={cn(
        "overflow-hidden rounded-xl border border-[color:var(--border-default)] bg-card",
        !framed &&
          "table-flat in-[.section-card]:rounded-none in-[.section-card]:border-0 in-[.section-card]:bg-transparent",
      )}
    >
      {/* A click on a column's head sorts the rows (table-sort.tsx). */}
      <TableSortProvider>
        <Table>{children}</Table>
      </TableSortProvider>
    </OverflowHintArea>
  );
}

// 16 px from the frame on both ends of every row (header, body, groups).
export const ROW_INSET =
  "[&>*:first-child]:pl-4 [&>*:last-child]:pr-4 in-[.section-card_.table-flat]:[&>*:first-child]:pl-0 in-[.section-card_.table-flat]:[&>*:last-child]:pr-0";

export function DataTableHeader({ children }: { children: React.ReactNode }) {
  return (
    <TableHeader>
      <TableRow
        className={cn(
          "border-[color:var(--border-default)] bg-[var(--surface-soft)] hover:bg-[var(--surface-soft)] in-[.section-card_.table-flat]:border-[color:var(--border-hairline)] in-[.section-card_.table-flat]:bg-transparent in-[.section-card_.table-flat]:hover:bg-transparent",
          ROW_INSET,
        )}
      >
        {children}
      </TableRow>
    </TableHeader>
  );
}

// `icon`: what the column holds (lib/ui/column-icons.ts), drawn before its
// name; one kind of column, one icon in every table.
export function DataTableHead({
  children,
  className,
  icon,
  lead,
  ...columnProps
}: ColumnProps & {
  children: React.ReactNode;
  className?: string;
  icon?: ColumnIcon;
  // Before the label, outside its sort button: the « tick every row » box
  // of a list whose first column stays on the left (SelectAllBox).
  lead?: React.ReactNode;
}) {
  const label = (
    <SortableHeadLabel icon={icon}>{children}</SortableHeadLabel>
  );
  return (
    <TableHead
      className={cn(
        "relative h-11 px-3.5 text-[length:var(--type-body-md)] font-medium text-[color:var(--text-secondary)]",
        column(columnProps),
        className,
      )}
    >
      {lead ? (
        <span className="flex min-w-0 items-center">
          {lead}
          {label}
        </span>
      ) : (
        label
      )}
    </TableHead>
  );
}

// A hairline between rows, none under the last (the frame closes it); on a
// merged <th scope="rowgroup"> too (« Titres et artistes »). On the
// cells: the shadcn body strips every border of its last row, the one above
// it included.
export function DataTableBody({ children }: { children: React.ReactNode }) {
  return (
    <SortedTableBody className="[&>tr+tr>:is(td,th)]:border-t [&>tr+tr>:is(td,th)]:border-[color:var(--border-hairline)] in-[.section-card_.table-flat]:[&>tr+tr>:is(td,th)]:border-transparent">
      {children}
    </SortedTableBody>
  );
}

// `relative`: a DataTableLink inside covers the whole row. Safari (26.3 still)
// ignores `relative` on a <tr>: every link then covers the whole table and the
// last row catches every click. A transform makes the row the containing block.
// Only a row with a DataTableLink lights up under the pointer: it opens.
// `group/row`: what shows only on a hovered row (RowActions `reveal`).
export function DataTableRow({
  children,
  className,
  pinned = false,
}: {
  children: React.ReactNode;
  className?: string;
  // A total (or a line « hors sous-budgets »): stays where it is when the
  // table is sorted.
  pinned?: boolean;
}) {
  return (
    <TableRow
      data-sort-fixed={pinned ? "" : undefined}
      className={cn(
        "group/row relative [transform:translate(0)] border-0 hover:bg-transparent has-[[data-row-link]]:hover:bg-[var(--control-bg-hover)]",
        ROW_INSET,
        className,
      )}
    >
      {children}
    </TableRow>
  );
}

// `colSpan`: a cell over several columns (a row of another kind in the same
// table). `rowSpan` and `scope`: a cell over several rows that heads them, a
// <th> (« Titres et artistes »: a title's cell beside its artists' rows,
// `scope="rowgroup"` over its <tbody>), drawn as the other cells.
export function DataTableCell({
  children,
  className,
  colSpan,
  rowSpan,
  scope,
  sort,
  ...columnProps
}: ColumnProps & {
  children: React.ReactNode;
  className?: string;
  colSpan?: number;
  rowSpan?: number;
  scope?: "row" | "rowgroup";
  // What the column's sort reads when the text does not sort well (an ISO
  // date shown as « Hier », an amount in words); the text otherwise.
  sort?: string | number;
}) {
  const Cell = scope ? TableHead : TableCell;
  return (
    <Cell
      data-sort={sort}
      colSpan={colSpan}
      rowSpan={rowSpan}
      scope={scope}
      className={cn(
        // 48 px a row in the new style (docs/STYLE-FINANCE-PARTOUT.md § 4.2).
        "px-3.5 py-3 text-[length:var(--type-body-md)] font-medium modern:h-12",
        column(columnProps),
        className,
      )}
    >
      {children}
    </Cell>
  );
}

// The row's main link: its pseudo-element covers the whole row. Other
// interactive elements of the row need `relative z-10` to stay clickable.
// Prepared on intent only (ViewLink): a list prefetching every row it shows
// rendered each record's page at once (page loads audit, 27/10).
// Without `href` (an archived row has no page) the text stays plain.
export function DataTableLink({
  href,
  newTab = false,
  onOpen,
  children,
}: {
  href: string | null;
  // A file opened in the browser, outside the app: a plain link, new tab.
  newTab?: boolean;
  // The row opens a panel on the page (Finance's side sheet) instead of a
  // page: a button covering the row, `href` then null.
  onOpen?: () => void;
  children: React.ReactNode;
}) {
  const link = { "data-row-link": "" };
  const className =
    "truncate outline-none after:absolute after:inset-0 hover:underline focus-visible:underline";
  if (onOpen)
    return (
      <button
        type="button"
        onClick={onOpen}
        className={cn(className, "min-w-0 text-left")}
        {...link}
      >
        {children}
      </button>
    );
  if (href === null) return <span className="truncate">{children}</span>;
  if (newTab)
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        {...link}
      >
        {children}
      </a>
    );
  return (
    <ViewLink href={href} className={className} {...link}>
      {children}
    </ViewLink>
  );
}

// First cell: a visual (icon disc, avatar), a title and an optional subtitle.
export function DataTableMedia({
  visual,
  title,
  subtitle,
}: {
  visual?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
}) {
  // The subtitle under the title, two short lines rather than one long one
  // that takes the room of the other columns (Sacha 24/11/2026, back from
  // a single line after the Réseau and the Contrats).
  return (
    <div className="flex items-center gap-3">
      {visual}
      <div className="flex min-w-0 flex-col">
        <span className="flex min-w-0">{title}</span>
        {subtitle && (
          <span className="min-w-0 truncate text-[length:var(--type-caption)] leading-[var(--type-caption-lh)] text-[color:var(--text-tertiary)]">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}

// The icon of a row without a picture, alone, muted, before its name: no
// disc (Sacha, 27/11/2026, after Accordee). `className`: its hue, or the
// width of the pictures it stands among (Réseau: `size-9 justify-center`, so
// the names stay aligned with the photos').
export function DataTableIcon({
  icon: Icon,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center text-[color:var(--text-tertiary)]",
        className,
      )}
    >
      <Icon className="size-[18px]" />
    </span>
  );
}

// A group's title across every column (« En retard 2 », « À venir 3 »), on
// the soft band: Travail folds its rows from it, the calls list only names
// them. `columns`: every column, hidden ones included. Without `columns`
// the band is laid on the table's columns: its children are its cells
// (DataTableGroupCell), one a column (the deals of a project).
export function DataTableGroupRow({
  columns,
  children,
}: {
  columns?: number;
  children: React.ReactNode;
}) {
  return (
    <TableRow
      // Stays in place when the table is sorted; its rows sort under it.
      data-sort-fixed=""
      className={cn(
        "border-0 bg-[var(--surface-soft)] hover:bg-[var(--surface-soft)] has-aria-expanded:bg-[var(--surface-soft)]",
        ROW_INSET,
      )}
    >
      {columns === undefined ? (
        children
      ) : (
        <TableCell colSpan={columns} className="px-0 py-2">
          {children}
        </TableCell>
      )}
    </TableRow>
  );
}

/**
 * A cell of a band laid on the table's columns (DataTableGroupRow without
 * `columns`): what the group holds under the column that says it for each
 * row (a project's accords under « Étape », their date under « Échéance »).
 * The same `hideBelow` and `fill` as its column, so both leave together; no
 * rule between the cells, the band stays one strip.
 */
export function DataTableGroupCell({
  children,
  className,
  ...columnProps
}: ColumnProps & {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <TableCell
      className={cn(
        "py-2 text-[length:var(--type-body-md)] font-medium not-last:border-r-0",
        column(columnProps),
        className,
      )}
    >
      {children}
    </TableCell>
  );
}

const FOLD_FOCUS =
  "rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";
const FOLD_TITLE =
  "text-[length:var(--type-body-md)] font-semibold text-[color:var(--text-primary)]";

/**
 * A group's title that folds its rows (Asana's sections: Travail's « En
 * retard  2 », the deals by project), inside DataTableGroupRow; its state
 * from `useFoldedGroups`. The chevron and the title are one button; with
 * `href` the title opens its page and the chevron alone folds. `aside`:
 * what the group holds, right after the title (always in sight, even when
 * the table scrolls sideways; on a phone, under the title).
 */
export function DataTableGroupFold({
  label,
  open,
  onToggle,
  count,
  danger = false,
  href,
  aside,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  count?: number;
  // The title in the alert colour (« En retard »).
  danger?: boolean;
  href?: string | null;
  aside?: React.ReactNode;
}) {
  const chevron = (
    <IconChevronDown
      aria-hidden
      className={cn(
        "size-3.5 shrink-0 text-[color:var(--text-tertiary)] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none",
        !open && "-rotate-90",
      )}
    />
  );
  const title = (
    <span className={cn("truncate", danger && "text-error")}>{label}</span>
  );
  const tally = count !== undefined && (
    <span className="font-medium text-[color:var(--text-tertiary)]">
      {count}
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
      {href ? (
        <span className={cn("flex min-w-0 items-center gap-2", FOLD_TITLE)}>
          <button
            type="button"
            aria-expanded={open}
            aria-label={label}
            onClick={onToggle}
            className={cn(
              "-ml-1 flex size-5 shrink-0 items-center justify-center",
              FOLD_FOCUS,
            )}
          >
            {chevron}
          </button>
          <ViewLink
            href={href}
            className={cn(
              "min-w-0 truncate hover:underline focus-visible:underline",
              FOLD_FOCUS,
            )}
          >
            {label}
          </ViewLink>
          {tally}
        </span>
      ) : (
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className={cn(
            "-ml-1 flex min-w-0 items-center gap-2 px-1 [@media(hover:hover)]:hover:text-[color:var(--text-secondary)]",
            FOLD_TITLE,
            FOLD_FOCUS,
          )}
        >
          {chevron}
          {title}
          {tally}
        </button>
      )}
      {aside}
    </div>
  );
}

// Last column: the row's "⋯" menu (RowActions), as narrow as its button.
// `className`: a table that scrolls sideways keeps it in sight (`sticky`,
// « Titres et artistes »).
export function DataTableActionsHead({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <TableHead className={cn("h-11 w-12 px-0", className)}>
      <span className="sr-only">{label}</span>
    </TableHead>
  );
}

export function DataTableActionsCell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TableCell className={cn("w-12 px-0 py-3 text-right", className)}>
      {children}
    </TableCell>
  );
}
