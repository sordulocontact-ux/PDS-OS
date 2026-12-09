"use client";

import { IconPlus } from "nucleo-sharp-essential";

import { ActionPanel } from "@/components/marketing/planche/action-panel";
import { MARKETING_KINDS } from "@/components/marketing/planche/type-icons";
import { PlancheBoard } from "@/components/ui/planche/planche-board";
import { Button } from "@/components/ui/button";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { BoardView } from "@/lib/ui/planche/view";
import type { BriefRow } from "@/lib/marketing/strategy/brief-data";

import { useBriefErrors } from "./brief-errors";
import { laneKey, useBriefPlanche } from "./use-brief-planche";

const fr = { marketingPlanche, marketingStrategy };

type Release = { id: string | null; name: string; date: string | null };

/**
 * The actions of the Brief de sortie on the Planche (proto « Planche 3 »):
 * for its author, « + Action » (the type in tiles, then its panel), a card
 * opens its panel, moves by dragging or the arrows; for who reads, the same
 * board, zoomable, nothing moves. What is missing at the sending is said
 * under it (focused by « Envoyer »).
 */
export function BriefPlanche({
  projectId,
  rows,
  releases,
  editable,
  view = null,
}: {
  projectId: string;
  rows: BriefRow[];
  releases: Release[];
  editable: boolean;
  // « Planning » or « Liste » asked in the address (?vue=).
  view?: BoardView | null;
}) {
  const p = useBriefPlanche({ projectId, rows, releases, editable });
  const shown = useBriefErrors().shown;
  const proposals = rows.filter((r) => r.ref.kind === "proposal").length;
  const error =
    shown.has("actions") && rows.length === 0
      ? fr.marketingStrategy.errors.actions
      : shown.has("proposals") && proposals > 0
        ? fr.marketingStrategy.errors.proposals(proposals)
        : null;
  const lanes = releases.map((r) => ({
    key: laneKey(r.id),
    name: r.name,
    date: r.date,
  }));
  return (
    <>
      <PlancheBoard
        title={fr.marketingPlanche.title}
        kinds={MARKETING_KINDS}
        lanes={lanes}
        items={p.items}
        onOpen={editable ? p.open : undefined}
        onMove={editable ? p.move : undefined}
        selectedKey={p.selectedKey}
        view={view}
        notice={
          p.notice && (
            <span
              role="status"
              className="flex items-center gap-2 text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]"
            >
              {p.notice}
              <Button
                size="sm"
                variant="link"
                className="h-auto px-0"
                onClick={p.undoNotice}
              >
                {fr.marketingPlanche.undo}
              </Button>
            </span>
          )
        }
        action={
          editable && (
            <Button size="sm" variant="outline" onClick={p.startNew}>
              <IconPlus aria-hidden data-icon="inline-start" />
              {fr.marketingPlanche.add}
            </Button>
          )
        }
        footer={
          error && (
            <span
              id="brief-missing-actions"
              tabIndex={-1}
              className="text-xs font-medium text-error"
            >
              {error}
            </span>
          )
        }
      />
      {editable && (
        <ActionPanel
          state={p.panel}
          lanes={lanes}
          pending={p.pending}
          error={p.error}
          returnFocusId={p.returnFocusId}
          onChange={p.change}
          onType={p.chooseType}
          onSave={p.save}
          onRemove={p.remove}
          onClose={p.close}
        />
      )}
    </>
  );
}
