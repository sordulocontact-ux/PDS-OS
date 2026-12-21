"use client";

import { MARKETING_KINDS } from "@/components/marketing/planche/type-icons";
import { BoardList } from "@/components/ui/planche/board-list";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import type { BriefRow } from "@/lib/marketing/strategy/brief-data";

import { briefItems, laneKey } from "./use-brief-planche";

type Release = { id: string | null; name: string; date: string | null };

/**
 * The rétroplanning in the Brief read as a document (Sacha 17/12/2026: the
 * frieze, its zoom and its « Planning | Liste » were a tool set in a page):
 * a section of the document, titled as its columns, one line per action in
 * the order of their days, « À dater » last. The frieze stays where the plan
 * is written (the Brief's questions) and followed (the Marketing page).
 */
export function BriefPlanningRead({
  rows,
  releases,
}: {
  rows: BriefRow[];
  releases: Release[];
}) {
  if (rows.length === 0) return null;
  return (
    <section className="flex min-w-0 flex-col">
      <h3 className="border-b border-[color:var(--border-hairline)] pb-2 text-caption font-semibold text-[color:var(--text-tertiary)]">
        {marketingPlanche.title}
      </h3>
      <BoardList
        lanes={releases.map((r) => ({
          key: laneKey(r.id),
          name: r.name,
          date: r.date,
        }))}
        items={briefItems(rows, false)}
        kinds={MARKETING_KINDS}
        today={null}
        flush
      />
    </section>
  );
}
