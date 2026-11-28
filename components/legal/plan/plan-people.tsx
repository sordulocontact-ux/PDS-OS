"use client";

import { DecisionSheet } from "@/components/legal/contracts/decision-sheet";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { EmptyNote } from "@/components/shell/empty-state";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useSheetRow } from "@/components/ui/use-sheet-row";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import type { PersonLine } from "@/lib/legal/plan/work";
import { cn } from "@/lib/utils";

const fr = { legalDemarches };

/**
 * « Par artistes » of the Plan d'action (PDS MIC 3, 10): each person, the
 * titles they are on, how far their fiche, agreement and contract went, and
 * their one next action. A line opens the person's decision in its side
 * sheet (`?ouvrir=<key>`, also from « Décider les accords » and a démarche):
 * mounted in every view, the table only in this one (`showTable`).
 */
export function PlanPeople({
  projectId,
  people,
  agreements,
  showTable,
  organizationId,
  requests,
  direction,
}: {
  projectId: string;
  people: PersonLine[];
  agreements: AgreementRow[];
  showTable: boolean;
  organizationId: string | null;
  requests: Record<string, RequestState>;
  direction: string;
}) {
  const t = fr.legalDemarches.work.people;
  const [index, setSheet] = useSheetRow(agreements.map((a) => a.key));
  const sheet = index !== null && (
    <DecisionSheet
      projectId={projectId}
      rows={agreements}
      index={index}
      onMove={setSheet}
      onClose={() => setSheet(null)}
      organizationId={organizationId}
      requests={requests}
      direction={direction}
    />
  );
  if (!showTable) return sheet || null;
  return (
    <>
      {people.length === 0 ? (
        <EmptyNote>{t.empty}</EmptyNote>
      ) : (
        <DataTable>
          <DataTableHeader>
            <DataTableHead icon="person" fill className="max-w-0">
              {t.columns.person}
            </DataTableHead>
            <DataTableHead icon="master" hideBelow="md">
              {t.columns.titles}
            </DataTableHead>
            <DataTableHead icon="ongoing">{t.columns.progress}</DataTableHead>
            <DataTableHead icon="next" hideBelow="lg">
              {t.columns.next}
            </DataTableHead>
          </DataTableHeader>
          <DataTableBody>
            {people.map((person) => {
              const at = agreements.findIndex((a) => a.key === person.key);
              return (
                <DataTableRow key={person.key}>
                  <DataTableCell fill className="max-w-0">
                    <DataTableMedia
                      title={
                        <DataTableLink
                          href={at >= 0 ? null : person.href}
                          onOpen={at >= 0 ? () => setSheet(at) : undefined}
                        >
                          {person.name}
                        </DataTableLink>
                      }
                      subtitle={person.roles || undefined}
                    />
                  </DataTableCell>
                  <DataTableCell hideBelow="md">
                    <span className="line-clamp-2 break-words whitespace-normal">
                      {person.titles.join(", ") || EMPTY_CELL}
                    </span>
                  </DataTableCell>
                  <DataTableCell>
                    <span className="flex w-24 flex-col gap-1">
                      <span className="text-caption text-[color:var(--text-secondary)]">
                        {t.progress(person.done, person.total)}
                      </span>
                      <ProgressBar
                        value={person.done}
                        max={person.total}
                        label={t.progress(person.done, person.total)}
                        tone={
                          person.total > 0 && person.done === person.total
                            ? "success"
                            : "ink"
                        }
                        size="sm"
                      />
                    </span>
                  </DataTableCell>
                  <DataTableCell hideBelow="lg">
                    <span
                      className={cn(
                        "line-clamp-2 break-words whitespace-normal",
                        person.nextTone === "me" &&
                          "font-semibold text-[color:var(--selection)]",
                        person.nextTone === "warn" &&
                          "text-[color:var(--tone-warning-fg)]",
                      )}
                    >
                      {person.next}
                    </span>
                  </DataTableCell>
                </DataTableRow>
              );
            })}
          </DataTableBody>
        </DataTable>
      )}
      {sheet}
    </>
  );
}
