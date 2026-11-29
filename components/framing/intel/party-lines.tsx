"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { PartyCard } from "@/components/framing/intel/party-card";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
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
import { ToneCallout } from "@/components/ui/tone-callout";
import type { LegalPartyBoard } from "@/lib/framing/legal-parties";
import {
  partyDocument,
  partySituation,
  partyStateLabel,
} from "@/lib/framing/legal-party-words";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { framingPartyTone } from "@/lib/ui/state-tones";

const fr = { framingIntel };

/**
 * « Quels contrats faut-il prévoir ? » (PROJ-BUG-03; retours d'Ibé « PDS MIC
 * 3 », 02): a grid to read — each party with its titles, what it is to the
 * project, the contract PO proposes, its state —, and a card to decide the
 * party chosen in it (the first one still open, at first). An artist's
 * nature is the Juridique's own decision (PartyCard). The decisions left are
 * named at the head of the step (« À décider »), not counted here.
 * Also in the card « 06 · Cadre juridique » once the question is answered,
 * still decided there while the dimension is open.
 */
export function PartyLines({
  projectId,
  board,
  members,
  legacy,
  editable,
  canDecide,
  nextHref,
  focus = null,
}: {
  projectId: string;
  board: LegalPartyBoard;
  members: Array<{ personId: string; name: string }>;
  // A free-text answer written before the qualification, kept in sight.
  legacy: string | null;
  editable: boolean;
  // May decide the Juridique's contracts (manage_legal).
  canDecide: boolean;
  // The question screen goes on to the next question; the card does not.
  nextHref?: string;
  // The party asked for from « À décider » (« Contrat à choisir : Léo »):
  // its card is opened and brought into view, not the first one open (test
  // des cas limites du 29/11/2026).
  focus?: string | null;
}) {
  const t = fr.framingIntel.parties;
  const open = board.lines.find((l) => !l.settled && !l.automatic);
  const [picked, setPicked] = useState<string | null>(focus);
  // Another party asked for while the grid stays mounted.
  const [asked, setAsked] = useState(focus);
  if (focus !== asked) {
    setAsked(focus);
    setPicked(focus);
  }
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focus) return;
    // After the navigation's own scroll.
    const frame = requestAnimationFrame(() =>
      card.current?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      }),
    );
    return () => cancelAnimationFrame(frame);
  }, [focus]);
  const selected = editable
    ? (board.lines.find((l) => l.key === picked && !l.automatic) ?? open)
    : undefined;

  return (
    <div className="flex flex-col gap-4">
      {legacy && <ToneCallout tone="neutral">{t.legacy(legacy)}</ToneCallout>}
      {board.lines.length === 0 ? (
        <p className="text-body-md text-muted-foreground">{t.none}</p>
      ) : (
        <DataTable>
          <DataTableHeader>
            <DataTableHead icon="person" fill>
              {t.columns.party}
            </DataTableHead>
            <DataTableHead icon="role" hideBelow="md">
              {t.columns.situation}
            </DataTableHead>
            <DataTableHead icon="contract">{t.columns.document}</DataTableHead>
            <DataTableHead icon="status">{t.columns.state}</DataTableHead>
          </DataTableHeader>
          <DataTableBody>
            {board.lines.map((line) => (
              <DataTableRow
                key={line.key}
                className={
                  selected?.key === line.key
                    ? "bg-[var(--selection-bg)] has-[[data-row-link]]:hover:bg-[var(--selection-bg)]"
                    : undefined
                }
              >
                <DataTableCell fill className="w-full max-w-0">
                  <DataTableMedia
                    title={
                      <DataTableLink
                        href={null}
                        onOpen={
                          editable && !line.automatic
                            ? () => setPicked(line.key)
                            : undefined
                        }
                      >
                        {line.name}
                      </DataTableLink>
                    }
                    subtitle={line.titles.join(" · ") || undefined}
                  />
                </DataTableCell>
                <DataTableCell hideBelow="md" className="max-w-56">
                  <span className="line-clamp-2 break-words whitespace-normal">
                    {partySituation(line)}
                  </span>
                </DataTableCell>
                <DataTableCell className="max-w-56">
                  <span className="line-clamp-2 break-words whitespace-normal">
                    {partyDocument(line)}
                  </span>
                </DataTableCell>
                <DataTableCell>
                  <StatusBadge tone={framingPartyTone[line.state]} size="sm">
                    {partyStateLabel(line.state)}
                  </StatusBadge>
                </DataTableCell>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      )}
      {selected && (
        <div ref={card} className="scroll-mt-6">
          <PartyCard
            key={selected.key}
            projectId={projectId}
            line={selected}
            members={members}
            canDecide={canDecide}
            onSaved={() => setPicked(null)}
          />
        </div>
      )}
      {board.unassignedRoles.length > 0 && (
        <p className="text-caption text-muted-foreground">
          {t.unassigned(board.unassignedRoles)}
        </p>
      )}
      {nextHref && board.lines.length > 0 && board.undecided === 0 && (
        <Link
          href={nextHref}
          className={buttonVariants({ size: "lg", className: "self-start" })}
        >
          <ButtonRoll>{fr.framingIntel.guide.next}</ButtonRoll>
        </Link>
      )}
    </div>
  );
}
