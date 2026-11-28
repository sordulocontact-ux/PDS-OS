"use client";

import { useState } from "react";

import { RulesCard } from "@/components/legal/confirmation/rules-card";
import type { DecideContext } from "@/components/legal/confirmation/title-contract-row";
import { TitleSheet } from "@/components/legal/confirmation/title-sheet";
import { TitleTable } from "@/components/legal/confirmation/title-table";
import { EmptyNote } from "@/components/shell/empty-state";
import { StepSection } from "@/components/shell/journey/step-section";
import { DataTableViews } from "@/components/ui/data-table";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { legal } from "@/lib/i18n/fr/legal";
import {
  TITLE_VIEWS,
  decisionsOf,
  inView,
  sacemExceptions,
  viewCounts,
  type TitleFilter,
  type TitleFocus,
} from "@/lib/legal/confirmation/synthesis";
import type { ProjectRules } from "@/lib/legal/sacem-titles";
import type { TitleSynthesis } from "@/lib/legal/title-synthesis";

const fr = { legal };

/**
 * The legal frame by title (PDS MIC 3, 04 and 05): the decisions to make
 * first, only when there are some, each opening its title on the decision;
 * the project's rules once; one line per title, filtered (Tous, À décider,
 * À suivre, Clairs — the counts are the filters); a title opens in a side
 * sheet where its contracts and its SACEM are decided.
 */
export function TitleBoard({
  titles,
  rules,
  canAct,
  decide,
}: {
  titles: TitleSynthesis[];
  rules: ProjectRules;
  canAct: boolean;
  decide: DecideContext;
}) {
  const t = fr.legal.titles;
  const [view, setView] = useState<TitleFilter>("all");
  const [open, setOpen] = useState<{
    masterId: string;
    focus: TitleFocus | null;
  } | null>(null);
  const decisions = decisionsOf(titles);
  const counts = viewCounts(titles);
  const shown = titles.filter((x) => inView(x, view));
  const index = open
    ? titles.findIndex((x) => x.masterId === open.masterId)
    : -1;

  return (
    <>
      {canAct && decisions.length > 0 && (
        <StepSection
          title={t.decisions.title}
          aside={
            <span className="text-[length:var(--type-micro)] text-[color:var(--text-secondary)] tabular-nums">
              {decisions.length}
            </span>
          }
        >
          <FactRows>
            {decisions.map((d) => (
              <FactRow
                key={d.key}
                value={d.label}
                onClick={() =>
                  setOpen({ masterId: d.masterId, focus: d.focus })
                }
                hrefLabel={t.decisions.act}
              />
            ))}
          </FactRows>
        </StepSection>
      )}

      <RulesCard
        projectId={decide.projectId}
        rules={rules}
        exceptions={sacemExceptions(titles)}
        canAct={canAct}
      />

      <StepSection title={t.heading}>
        <DataTableViews
          label={t.viewsLabel}
          views={TITLE_VIEWS.map((v) => ({
            label: t.views[v],
            count: counts[v],
            current: view === v,
            onSelect: () => setView(v),
          }))}
        >
          {shown.length === 0 ? (
            <EmptyNote>{t.empty[view]}</EmptyNote>
          ) : (
            <TitleTable
              titles={shown}
              onOpen={(masterId) => setOpen({ masterId, focus: null })}
            />
          )}
        </DataTableViews>
      </StepSection>

      {open && index >= 0 && (
        <TitleSheet
          titles={titles}
          index={index}
          focus={open.focus}
          onMove={(to) =>
            setOpen({ masterId: titles[to].masterId, focus: null })
          }
          onClose={() => setOpen(null)}
          canAct={canAct}
          decide={decide}
        />
      )}
    </>
  );
}
