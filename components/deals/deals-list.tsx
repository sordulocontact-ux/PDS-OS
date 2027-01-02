"use client";

import { DealAccords } from "@/components/deals/deal-accords";
import { DealsTable } from "@/components/deals/deals-table";
import type { TableLists } from "@/components/record-lists/list-selection-gestures";
import { SearchableList } from "@/components/ui/searchable-list";
import type { DealProjectHead } from "@/lib/deals/list-groups";
import type { ProjectDealCounts } from "@/lib/deals/project-groups";
import { dealName } from "@/lib/deals/names";
import type { Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { deals };

/** The deals with an instant search over the artist, the title, the
 * project, the stage and who negotiates; the page's filters on the line;
 * the rows found grouped by project. */
export function DealsList({
  rows,
  projectHeads,
  today,
  filters,
  empty,
  folders,
  lists,
  within = null,
}: {
  rows: Deal[];
  projectHeads: Record<string, DealProjectHead>;
  today: string;
  filters?: React.ReactNode;
  empty?: React.ReactNode;
  // The entry's folders, while the search is empty.
  folders?: React.ReactNode;
  lists?: TableLists;
  // One list or one project open: where its deals stand, all its tabs
  // together, under the table; no heading by project.
  within?: ProjectDealCounts | null;
}) {
  const t = fr.deals.search;
  return (
    <SearchableList
      items={rows}
      searchText={(d) => [
        dealName(d),
        d.projectTitle,
        d.artistName,
        fr.deals.stages[d.stage],
        d.assignee?.name,
        d.nextAction,
      ]}
      label={t.label}
      placeholder={t.placeholder}
      noResult={t.noResult}
      filters={filters}
      empty={empty}
      folders={folders}
    >
      {(visible) => (
        <div className="flex flex-col gap-3">
          <DealsTable
            rows={visible}
            projectHeads={projectHeads}
            today={today}
            grouped={within === null}
            lists={lists}
          />
          {within && (
            <div className="flex justify-end text-body-sm">
              <DealAccords counts={within} />
            </div>
          )}
        </div>
      )}
    </SearchableList>
  );
}
