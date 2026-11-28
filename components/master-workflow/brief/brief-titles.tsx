"use client";

import { useState } from "react";

import { StepSection } from "@/components/shell/journey/step-section";
import { BadgeLine } from "@/components/ui/badge-line";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
} from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import {
  hasOwnDirection,
  type BriefDirection,
  type BriefTitle,
} from "@/lib/master-workflow/brief-types";
import { briefTitleDirectionTone } from "@/lib/ui/state-tones";

import { BriefTitleSheet } from "./brief-title-sheet";

const fr = { masterBrief };

/**
 * A collective's titles in its Brief (PDS MIC 3, 04: « les choix communs au
 * projet sont saisis une fois, puis seules les exceptions sont traitées par
 * titre »): one line per title, where its source stands and whether its
 * artistic direction is the common one or its own (what it changes, in
 * grey). The line opens the title in a side sheet, where its own direction
 * is written for this title only.
 */
export function BriefTitles({
  projectId,
  titles,
  common,
  canEdit,
}: {
  projectId: string;
  titles: BriefTitle[];
  common: BriefDirection;
  canEdit: boolean;
}) {
  const t = fr.masterBrief.titles;
  const [open, setOpen] = useState<string | null>(null);
  const index = open ? titles.findIndex((x) => x.masterId === open) : -1;

  return (
    <StepSection title={t.heading}>
      <DataTable>
        <DataTableHeader>
          <DataTableHead icon="master" fill className="max-w-0">
            {t.columns.title}
          </DataTableHead>
          <DataTableHead icon="audio" hideBelow="md">
            {t.columns.source}
          </DataTableHead>
          <DataTableHead icon="notes">{t.columns.direction}</DataTableHead>
        </DataTableHeader>
        <DataTableBody>
          {titles.map((title) => {
            const own = hasOwnDirection(title.own);
            return (
              <DataTableRow key={title.masterId}>
                <DataTableCell fill className="max-w-0">
                  <DataTableMedia
                    title={
                      <DataTableLink
                        href={null}
                        onOpen={() => setOpen(title.masterId)}
                      >
                        {title.label}
                      </DataTableLink>
                    }
                  />
                </DataTableCell>
                <DataTableCell hideBelow="md">
                  <StatusBadge tone={title.source.tone} size="sm">
                    {title.source.label}
                  </StatusBadge>
                </DataTableCell>
                <DataTableCell>
                  <BadgeLine
                    badge={
                      <StatusBadge
                        tone={briefTitleDirectionTone[own ? "own" : "common"]}
                        size="sm"
                      >
                        {own ? t.own : t.common}
                      </StatusBadge>
                    }
                    line={own ? ownSummary(title.own) : null}
                  />
                </DataTableCell>
              </DataTableRow>
            );
          })}
        </DataTableBody>
      </DataTable>

      {index >= 0 && (
        <BriefTitleSheet
          projectId={projectId}
          titles={titles}
          index={index}
          common={common}
          canEdit={canEdit}
          onMove={(to) => setOpen(titles[to].masterId)}
          onClose={() => setOpen(null)}
        />
      )}
    </StepSection>
  );
}

/** What a title changes, cut short: its own direction first. */
function ownSummary(own: BriefDirection): string {
  const text = own.direction ?? own.references ?? own.constraints ?? "";
  return text.length > 80 ? `${text.slice(0, 79)}…` : text;
}
