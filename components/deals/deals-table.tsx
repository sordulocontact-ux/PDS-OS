"use client";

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
  DataTableText,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import {
  ListSelection,
  type TableLists,
} from "@/components/record-lists/list-selection-gestures";
import { SelectAllHead, SelectRowCell } from "@/components/ui/row-selection";
import { StatusBadge } from "@/components/ui/status-badge";
import { DealPhoto } from "@/components/deals/deal-photo";
import { useFoldedGroups } from "@/components/ui/use-folded-groups";
import { ViewLink } from "@/components/ui/view-link";
import { DealDueCell, dealDueSort } from "@/components/deals/deal-due-cell";
import { DealProjectGroupRow } from "@/components/deals/deal-project-group-row";
import { DealStageBadge } from "@/components/deals/deal-stage-badge";
import { routes } from "@/lib/auth/redirects";
import {
  groupDealRows,
  OTHER_DEALS,
  projectKeyOf,
  splitDealRowGroups,
  type DealProjectHead,
} from "@/lib/deals/list-groups";
import { dealName, negotiatorLabel } from "@/lib/deals/names";
import type { Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { records } from "@/lib/i18n/fr/records";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { contracts as contractsFr } from "@/lib/i18n/fr/contracts";
import { contractStateTone } from "@/lib/ui/state-tones";

const fr = { deals, pdsMic, records, contracts: contractsFr };

type Group = { key: string; label: string; rows: Deal[] };

/**
 * The deals (BIZ 4), the latest moved first: the row opens the deal, led by
 * its photo (the artist's, or the logo of its label or brand); its
 * project of a title's deal under the name; its type (its own column,
 * Sacha 24/11/2026), its stage, what comes next (a follow-up
 * due flagged) and who negotiates it. On an artist's page (BIZ 10):
 * `groups` titles them (to follow up, open, signed…) and `contracts` adds
 * each deal's contract and its state. In the Deals list, `projectHeads`
 * groups `rows` by project (PDS MIC, Ibé 02/12/2026): a project holding two
 * deals or more has its heading, laid on the columns and folding; the deals
 * alone in their project follow under « Autres deals », their project in
 * its own column (Sacha 09/12/2026: one fact a column, no heading for one
 * row). One group alone, or no project followed as one, has no heading.
 */
export function DealsTable({
  rows = [],
  groups,
  projectHeads,
  contracts,
  today,
  grouped = true,
  lists,
}: {
  rows?: Deal[];
  groups?: Group[];
  projectHeads?: Record<string, DealProjectHead>;
  contracts?: Record<string, { title: string; status: string }>;
  today: string;
  // False in one list or one project: no heading over its rows.
  grouped?: boolean;
  // The rows are ticked for the lists (the Deals page).
  lists?: TableLists;
}) {
  const t = fr.deals.table;
  const { isOpen, toggle } = useFoldedGroups<string>();
  const selects = lists !== undefined;
  const byProject =
    projectHeads && grouped ? groupDealRows(rows, projectHeads) : [];
  const split = byProject.length > 1 ? splitDealRowGroups(byProject) : null;
  const sections = split && split.projects.length > 0 ? split : null;
  // Only the reader's own deals (a negotiator): who negotiates says nothing
  // (Ibé 30/11/2026).
  const all = groups ? groups.flatMap((g) => g.rows) : rows;
  const showAssignee = !all.every((d) => d.mine);
  // « Projet » (the Deals list): a column while a row stands outside its
  // project's heading, which says it for the rows under it.
  const outside = sections ? sections.others.map((o) => o.deal) : rows;
  const showProject =
    projectHeads !== undefined && outside.some((d) => d.projectTitle);
  const columns =
    (contracts ? 7 : 5) -
    (showAssignee ? 0 : 1) +
    (showProject ? 1 : 0) +
    (selects ? 1 : 0);
  // The text columns share the width (Sacha, 12/11/2026: everything sat on
  // the left, the space left unused after « Négocié par »); the stage keeps
  // its 192 px.
  const row = (deal: Deal, underHeading = false) => {
    const head = projectHeads?.[projectKeyOf(deal)];
    // Alone in its project: no heading says when its accords are due.
    const projectDueOn =
      !underHeading && head && head.counts.total < 2 ? head.dueOn : null;
    // Its name does not say its project: the deal of a title.
    const titleDeal = deal.titleLabel !== null || deal.titlePosition !== null;
    return (
      <DataTableRow key={deal.id}>
        {selects && (
          <SelectRowCell
            row={{ id: deal.id, name: dealName(deal) }}
            label={fr.records.selection.row(dealName(deal))}
          />
        )}
        <DataTableCell fill>
          <DataTableMedia
            visual={<DealPhoto deal={deal} />}
            title={
              // A very long name is cut rather than pushing the last columns
              // out of the frame (whole on hover).
              <span className="flex max-w-80 min-w-0">
                <DataTableLink href={routes.deal(deal.id)}>
                  {dealName(deal)}
                </DataTableLink>
              </span>
            }
            subtitle={
              <>
                {/* On a phone, the hidden stage and type. */}
                <span className="sm:hidden">
                  {[stageLabel(deal), fr.deals.kinds[deal.kind]].join(" · ")}
                </span>
                {/* What it is about when its name does not say it: the
                  project of a title's deal, where « Projet » has no column
                  (an artist's page, a narrow screen). Not under a project's
                  heading, which already says it. */}
                {!underHeading && titleDeal && !showProject && (
                  <span className="hidden sm:inline">{deal.projectTitle}</span>
                )}
                {!underHeading && titleDeal && showProject && (
                  <span className="hidden sm:inline lg:hidden">
                    {deal.projectTitle}
                  </span>
                )}
              </>
            }
          />
        </DataTableCell>
        {showProject && (
          <DataTableCell hideBelow="lg">
            {underHeading ? null : <DealProjectCell deal={deal} />}
          </DataTableCell>
        )}
        <DataTableCell hideBelow={selects ? "2xl" : "xl"} className="w-40">
          <DataTableText>{fr.deals.kinds[deal.kind]}</DataTableText>
        </DataTableCell>
        <DataTableCell hideBelow="sm">
          <DealStageBadge deal={deal} />
        </DataTableCell>
        <DataTableCell
          hideBelow="md"
          fill
          sort={dealDueSort(deal, today, projectDueOn)}
        >
          <DealDueCell deal={deal} today={today} projectDueOn={projectDueOn} />
        </DataTableCell>
        {contracts && (
          <>
            <DataTableCell hideBelow="md" fill>
              <DataTableText>
                {contracts[deal.id]?.title ?? EMPTY_CELL}
              </DataTableText>
            </DataTableCell>
            <DataTableCell hideBelow="lg">
              <ContractStateCell contract={contracts[deal.id]} />
            </DataTableCell>
          </>
        )}
        {showAssignee && (
          <DataTableCell hideBelow="lg" fill>
            {negotiatorLabel(deal, EMPTY_CELL)}
          </DataTableCell>
        )}
      </DataTableRow>
    );
  };
  const table = (
    <DataTable>
      <DataTableHeader>
        {selects && <SelectAllHead label={fr.records.selection.all} />}
        <DataTableHead icon="deal" fill>
          {t.deal}
        </DataTableHead>
        {showProject && (
          <DataTableHead icon="project" hideBelow="lg">
            {t.project}
          </DataTableHead>
        )}
        {/* With the boxes to tick, « Négocié par » was pushed out at 1440. */}
        <DataTableHead
          icon="kind"
          hideBelow={selects ? "2xl" : "xl"}
          className="w-40"
        >
          {t.kind}
        </DataTableHead>
        <DataTableHead icon="step" hideBelow="sm">
          {t.stage}
        </DataTableHead>
        <DataTableHead icon="next" hideBelow="md" fill>
          {t.next}
        </DataTableHead>
        {contracts && (
          <>
            <DataTableHead icon="contract" hideBelow="md" fill>
              {t.contract}
            </DataTableHead>
            <DataTableHead icon="status" hideBelow="lg">
              {t.contractState}
            </DataTableHead>
          </>
        )}
        {showAssignee && (
          <DataTableHead icon="person" hideBelow="lg" fill>
            {t.assignee}
          </DataTableHead>
        )}
      </DataTableHeader>
      <DataTableBody>
        {groups
          ? groups.flatMap((group) => [
              <DataTableGroupRow key={group.key} columns={columns}>
                {group.label}
              </DataTableGroupRow>,
              ...group.rows.map((deal) => row(deal)),
            ])
          : sections
            ? // One child a row (the table sorts them under their heading).
              [
                ...sections.projects.flatMap((group) => [
                  <DealProjectGroupRow
                    key={group.key}
                    head={group.head}
                    open={isOpen(group.key)}
                    onToggle={() => toggle(group.key)}
                    project={showProject}
                    assignee={showAssignee}
                    selects={selects}
                  />,
                  ...(isOpen(group.key)
                    ? group.rows.map((deal) => row(deal, true))
                    : []),
                ]),
                ...(sections.others.length > 0
                  ? [
                      <DataTableGroupRow key={OTHER_DEALS} columns={columns}>
                        <DataTableGroupFold
                          label={fr.pdsMic.otherDeals}
                          count={sections.others.length}
                          open={isOpen(OTHER_DEALS)}
                          onToggle={() => toggle(OTHER_DEALS)}
                        />
                      </DataTableGroupRow>,
                      ...(isOpen(OTHER_DEALS)
                        ? sections.others.map(({ deal }) => row(deal))
                        : []),
                    ]
                  : []),
              ]
            : rows.map((deal) => row(deal))}
      </DataTableBody>
    </DataTable>
  );
  return lists ? <ListSelection {...lists}>{table}</ListSelection> : table;
}

/** A deal's project in its own column: its page when the reader sees it
 * (above the row's link), « — » without a project. */
function DealProjectCell({ deal }: { deal: Deal }) {
  if (!deal.projectTitle) return <>{EMPTY_CELL}</>;
  if (!deal.projectId || !deal.projectVisible)
    return <DataTableText>{deal.projectTitle}</DataTableText>;
  return (
    <ViewLink
      href={routes.project(deal.projectId)}
      className="relative z-10 block max-w-48 truncate rounded-sm hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {deal.projectTitle}
    </ViewLink>
  );
}

/** The stage in words; a stopped deal says how it ended (PDS MIC), « Autre »
 * keeps « Abandonné ». */
function stageLabel(deal: Deal) {
  return deal.stage === "abandoned" && deal.outcome && deal.outcome !== "other"
    ? fr.pdsMic.outcomes[deal.outcome]
    : fr.deals.stages[deal.stage];
}

/** The state of a deal's contract (an artist's page, BIZ 10); its title
 * has its own column. */
function ContractStateCell({
  contract,
}: {
  contract: { title: string; status: string } | undefined;
}) {
  if (!contract) return <>{EMPTY_CELL}</>;
  const states: Record<string, string> = fr.contracts.states;
  return (
    <StatusBadge
      tone={contractStateTone[contract.status] ?? "neutral"}
      size="sm"
    >
      {states[contract.status] ?? contract.status}
    </StatusBadge>
  );
}
