import { Fragment } from "react";

import { StepSection } from "@/components/shell/journey/step-section";
import { EmptyNote } from "@/components/shell/empty-state";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableGroupRow,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { legal } from "@/lib/i18n/fr/legal";
import type { PreviewGroup } from "@/lib/legal/confirmation/synthesis";
import { formatShortDate } from "@/lib/release/format";

const fr = { legal };

/**
 * Before confirming, the plan it will generate (JUR-06; PDS MIC 3, 05): each
 * action named, by title, with who answers for it and by when — not a count
 * by kind. Proposed, changed at the launch.
 */
export function PlanPreview({ groups }: { groups: PreviewGroup[] }) {
  const t = fr.legal.confirmation.preview;
  const p = fr.legal.plan;
  return (
    <StepSection title={t.title}>
      {groups.length === 0 ? (
        <EmptyNote>{t.empty}</EmptyNote>
      ) : (
        <DataTable>
          <DataTableHeader>
            <DataTableHead icon="next" fill>
              {t.action}
            </DataTableHead>
            <DataTableHead icon="person" hideBelow="sm">
              {p.responsible}
            </DataTableHead>
            <DataTableHead icon="date" hideBelow="sm">
              {p.due}
            </DataTableHead>
          </DataTableHeader>
          <DataTableBody>
            {groups.map((group) => (
              <Fragment key={group.masterId ?? "project"}>
                <DataTableGroupRow columns={3}>
                  <span className="text-caption font-medium text-[color:var(--text-secondary)]">
                    {group.title ?? t.project}
                  </span>
                </DataTableGroupRow>
                {group.actions.map((action) => (
                  <DataTableRow key={action.key}>
                    <DataTableCell fill>
                      <span className="break-words whitespace-normal">
                        {action.label}
                      </span>
                    </DataTableCell>
                    <DataTableCell hideBelow="sm">
                      {action.responsible ?? p.noResponsible}
                    </DataTableCell>
                    <DataTableCell
                      hideBelow="sm"
                      sort={action.dueOn ?? undefined}
                    >
                      {action.dueOn
                        ? formatShortDate(action.dueOn)
                        : EMPTY_CELL}
                    </DataTableCell>
                  </DataTableRow>
                ))}
              </Fragment>
            ))}
          </DataTableBody>
        </DataTable>
      )}
    </StepSection>
  );
}
