"use client";

import { Fragment } from "react";

import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableGroupFold,
  DataTableGroupRow,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { useFoldedGroups } from "@/components/ui/use-folded-groups";
import { MarkedText } from "@/components/ui/marked-text";
import { work } from "@/lib/i18n/fr/work";
import { workStatusTone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";
import { formatShortDay } from "@/lib/utils/day";
import type { WorkGroup, WorkRow } from "@/lib/work/rows";

import {
  ModuleTag,
  moduleOf,
  placeOf,
  ProjectTag,
  rowBadge,
  titleOf,
} from "./work-row";

const fr = { work };

const t = fr.work.table;

// Every column, hidden ones included: a group's title row spans them all.
const COLUMNS = 6;

// On a phone the state keeps only its badge's width: the action needs the rest.
const STATE_COLUMN = "w-px whitespace-nowrap sm:w-48";
// A date and a module's tag need less than the 192 px of a column.
const DUE_COLUMN = "w-28";
const MODULE_COLUMN = "w-36";

/** What the row asks: a decision, PO's proposals, a project's handover
 * status, else a gesture to do. */
function RowState({ row }: { row: WorkRow }) {
  return (
    rowBadge(row) ?? (
      <StatusBadge tone={workStatusTone.todo} size="sm">
        {t.todo}
      </StatusBadge>
    )
  );
}

/** A group's title (« En retard  2 »), folding its rows (Asana's sections). */
function GroupRow({
  group,
  count,
  open,
  onToggle,
}: {
  group: WorkGroup;
  count: number;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <DataTableGroupRow columns={COLUMNS}>
      <DataTableGroupFold
        label={t.groups[group]}
        count={count}
        danger={group === "overdue"}
        open={open}
        onToggle={onToggle}
      />
    </DataTableGroupRow>
  );
}

function ActionRow({ row }: { row: WorkRow }) {
  const moduleLabel = moduleOf(row);
  const place = placeOf(row);
  const where = [moduleLabel, place].filter(Boolean).join(" › ");
  return (
    <DataTableRow>
      <DataTableCell fill className="max-w-0">
        <DataTableMedia
          title={
            <DataTableLink href={row.href}>
              <MarkedText text={titleOf(row)} />
            </DataTableLink>
          }
          subtitle={
            // The project and the module show here once their column is
            // hidden.
            <>
              <span className="md:hidden">
                {[row.projectTitle, where].filter(Boolean).join(" · ")}
              </span>
              <span className="hidden md:inline lg:hidden">{where}</span>
              {place && <span className="hidden lg:inline">{place}</span>}
            </>
          }
        />
      </DataTableCell>
      <DataTableCell hideBelow="md">
        <ProjectTag row={row} />
      </DataTableCell>
      <DataTableCell
        hideBelow="lg"
        className={cn(
          MODULE_COLUMN,
          !row.module && "text-[color:var(--text-tertiary)]",
        )}
      >
        {row.module ? <ModuleTag row={row} /> : EMPTY_CELL}
      </DataTableCell>
      <DataTableCell
        hideBelow="sm"
        className={cn(
          DUE_COLUMN,
          "tabular-nums",
          row.overdue
            ? "text-error"
            : !row.due && "text-[color:var(--text-tertiary)]",
        )}
      >
        {row.due ? formatShortDay(row.due, { bare: true }) : EMPTY_CELL}
      </DataTableCell>
      <DataTableCell
        hideBelow="xl"
        className={cn(!row.validator && "text-[color:var(--text-tertiary)]")}
      >
        <span className="block truncate">{row.validator ?? EMPTY_CELL}</span>
      </DataTableCell>
      <DataTableCell className={STATE_COLUMN}>
        <RowState row={row} />
      </DataTableCell>
    </DataTableRow>
  );
}

/**
 * The global Travail as one table (Asana « My tasks », Plane, GitLab): the
 * action and where it is, its project's tag, its module's tag (Master,
 * Juridique…), its due date, who validates, what it asks; its rows under the
 * groups by when, each foldable.
 */
export function WorkTable({
  groups,
}: {
  groups: { group: WorkGroup; rows: WorkRow[] }[];
}) {
  const { isOpen, toggle } = useFoldedGroups<WorkGroup>();

  return (
    <DataTable>
      <DataTableHeader>
        <DataTableHead icon="next" fill>
          {t.columns.action}
        </DataTableHead>
        <DataTableHead icon="project" hideBelow="md">
          {t.columns.project}
        </DataTableHead>
        <DataTableHead icon="kind" hideBelow="lg" className={MODULE_COLUMN}>
          {t.columns.module}
        </DataTableHead>
        <DataTableHead icon="date" hideBelow="sm" className={DUE_COLUMN}>
          {t.columns.due}
        </DataTableHead>
        <DataTableHead icon="person" hideBelow="xl">
          {t.columns.validator}
        </DataTableHead>
        <DataTableHead icon="status" className={STATE_COLUMN}>
          {t.columns.state}
        </DataTableHead>
      </DataTableHeader>
      <DataTableBody>
        {groups.map(({ group, rows }) => {
          const open = isOpen(group);
          return (
            <Fragment key={group}>
              <GroupRow
                group={group}
                count={rows.length}
                open={open}
                onToggle={() => toggle(group)}
              />
              {open && rows.map((row) => <ActionRow key={row.key} row={row} />)}
            </Fragment>
          );
        })}
      </DataTableBody>
    </DataTable>
  );
}
