"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import type { DecideContext } from "@/components/legal/confirmation/title-contract-row";
import { TitleSheet } from "@/components/legal/confirmation/title-sheet";
import { TitleTable } from "@/components/legal/confirmation/title-table";
import { EmptyNote } from "@/components/shell/empty-state";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { TitleFocus } from "@/lib/legal/confirmation/synthesis";
import type { PlanWork } from "@/lib/legal/plan/work";
import type { TitleSynthesis } from "@/lib/legal/title-synthesis";

const fr = { legalDemarches };

/**
 * « Par titres » of the Plan d'action (PDS MIC 3, 10): each title, its
 * contracts, its split and its SACEM decision apart, its next action (the
 * Confirmation's lines, `TitleTable`, with the split). A line opens the
 * title's side sheet; `?sacem=<title>` (« Décider la SACEM ») opens it on
 * its SACEM. Mounted in every view, the table only in this one.
 */
export function PlanTitles({
  titles,
  splits,
  showTable,
  canAct,
  decide,
}: {
  titles: TitleSynthesis[];
  splits: PlanWork["splits"];
  showTable: boolean;
  canAct: boolean;
  decide: DecideContext;
}) {
  const wanted = useSearchParams().get("sacem");
  const [open, setOpen] = useState<{
    masterId: string;
    focus: TitleFocus | null;
  } | null>(() =>
    wanted ? { masterId: wanted, focus: { kind: "sacem" } } : null,
  );
  const [seen, setSeen] = useState(wanted);
  if (wanted !== seen) {
    setSeen(wanted);
    setOpen(wanted ? { masterId: wanted, focus: { kind: "sacem" } } : null);
  }
  const index = open
    ? titles.findIndex((x) => x.masterId === open.masterId)
    : -1;
  const sheet = open && index >= 0 && (
    <TitleSheet
      titles={titles}
      index={index}
      focus={open.focus}
      onMove={(to) => setOpen({ masterId: titles[to].masterId, focus: null })}
      onClose={() => setOpen(null)}
      canAct={canAct}
      decide={decide}
    />
  );
  if (!showTable) return sheet || null;
  return (
    <>
      {titles.length === 0 ? (
        <EmptyNote>{fr.legalDemarches.work.titles.empty}</EmptyNote>
      ) : (
        <TitleTable
          titles={titles}
          onOpen={(masterId) => setOpen({ masterId, focus: null })}
          splits={{
            label: fr.legalDemarches.work.titles.split,
            byTitle: splits,
          }}
        />
      )}
      {sheet}
    </>
  );
}
