"use client";

import { IconChevronRight } from "nucleo-sharp-essential";

import { Button } from "@/components/ui/button";
import { SideSheet } from "@/components/ui/side-sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { ViewLink } from "@/components/ui/view-link";
import { projectPlanning } from "@/lib/i18n/fr/project-planning";
import type { PlanningCard, PlanningData } from "@/lib/project-plan/planning";
import { lateDays } from "@/lib/project-plan/milestones";
import { cn } from "@/lib/utils";

import { cardDay, cardName } from "./planning-board-model";

const t = projectPlanning;

/** A milestone opened from the Planning: its day, who it is about and where
 * each one stands, then the page where it is done. */
export function PlanningSheet({
  cards,
  openKey,
  lines,
  today,
  onOpen,
}: {
  // The milestones in the lines' order (↑ ↓ go from one to the next).
  cards: PlanningCard[];
  openKey: string | null;
  lines: PlanningData["lines"];
  today: string;
  onOpen: (key: string | null) => void;
}) {
  const index = cards.findIndex((c) => c.key === openKey);
  const card = cards[index];
  const to = card && lines[card.line];
  return (
    <SideSheet
      open={Boolean(card)}
      onClose={() => onOpen(null)}
      title={card ? cardName(card) : ""}
      index={Math.max(0, index)}
      total={cards.length}
      onMove={(i) => onOpen(cards[i]?.key ?? null)}
    >
      {card && (
        <div className="flex flex-col gap-4">
          <p
            className={cn(
              "text-[length:var(--type-body-sm)] tabular-nums",
              lateDays(card, today)
                ? "text-[color:var(--tone-danger-fg)]"
                : "text-[color:var(--text-secondary)]",
            )}
          >
            {t.lines[card.line]} · {cardDay(card, card.day, card.end, today)}
          </p>
          {card.people.length > 0 && (
            <ul className="border-t border-[color:var(--border-hairline)]">
              {card.people.map((p, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between gap-3 border-b border-[color:var(--border-hairline)] py-2.5"
                >
                  <span className="min-w-0 break-words">{p.name}</span>
                  {p.state && (
                    <StatusBadge tone={p.state.tone} size="sm">
                      {p.state.label}
                    </StatusBadge>
                  )}
                </li>
              ))}
            </ul>
          )}
          {to && (
            <Button
              className="self-end"
              nativeButton={false}
              render={<ViewLink href={to.href} />}
            >
              {t.open[to.open]}
              <IconChevronRight aria-hidden data-icon="inline-end" />
            </Button>
          )}
        </div>
      )}
    </SideSheet>
  );
}
