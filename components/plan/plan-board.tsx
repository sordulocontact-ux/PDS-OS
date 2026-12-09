"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { PlanCard } from "@/components/plan/plan-card";
import { PlanColumns } from "@/components/plan/plan-columns";
import { Button } from "@/components/ui/button";
import { FilterChip } from "@/components/ui/filter-chip";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";
import { planCards as planCardsText } from "@/lib/i18n/fr/plan-steps";
import { launchProjectPlan } from "@/lib/plan/actions";
import { cardStatus, planCards } from "@/lib/plan/cards";
import {
  PLAN_COLUMNS,
  type PlanColumn,
  type ProposedItem,
} from "@/lib/plan/propose";
import { stepStatus } from "@/lib/plan/steps";
import type { WorkflowKey, WorkflowState } from "@/lib/workflow-status/rules";

const fr = { framingIntel, framingJourney };

export type PlanContext = {
  states: Partial<Record<WorkflowKey, WorkflowState | "restricted">>;
  targetDate: string | null;
};

/**
 * The plan proposed by code once the Brief is validated (ticket § 9; proto
 * « cadrage-simple.html » v2, Sacha 04/12/2026): the fil conducteur from
 * now to the release — Focus, Pendant ce temps, Ensuite —, one card per
 * workflow and ONE for the Marketing (« Commence par la Stratégie »), a
 * date only for the master final. A click on a card opens its pilot, one
 * at a time; nothing is recorded before « Lancer le plan », which starts
 * every workflow (launch_project_plan).
 */
export function PlanBoard({
  projectId,
  items,
  members,
  editable,
  context,
}: {
  projectId: string;
  items: ProposedItem[];
  members: Array<{ personId: string; name: string }>;
  editable: boolean;
  context: PlanContext;
}) {
  const t = fr.framingIntel.plan;
  const { pending, run, error } = useWriteSubmit(
    undefined,
    fr.framingJourney.done.planLaunched,
  );
  // The pilot chosen per card (a card key), applied to its items.
  const [pilots, setPilots] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const cards = planCards(items);
  const nameOf = (id: string | null) =>
    members.find((m) => m.personId === id)?.name ?? null;
  const pilotOf = (card: (typeof cards)[number]) =>
    pilots[card.key] ?? card.ownerPersonId;

  const launch = () =>
    run(() =>
      launchProjectPlan(
        projectId,
        cards.flatMap((card) =>
          card.items.map((item) => ({
            key: item.key,
            column: item.column,
            removed: false,
            ownerPersonId: pilots[card.key] ?? item.ownerPersonId,
            executorPersonId: item.executorPersonId,
            dueDate: item.dueDate,
            dependsOn: item.dependsOn,
            order: items.indexOf(item),
          })),
        ),
      ),
    );

  const byColumn = Object.fromEntries(
    PLAN_COLUMNS.map((column) => [
      column,
      cards
        .filter((c) => c.column === column)
        .map((card) => {
          const state = cardStatus(
            card.items.map((i) => stepStatus(i, context.states)),
          );
          return (
            <li key={card.key} className="min-w-0">
              <PlanCard
                title={card.title}
                sub={card.sub}
                // Before the launch, « Non démarré » says nothing.
                status={state === "not_started" ? null : state}
                pilot={nameOf(pilotOf(card))}
                dueDate={card.dueDate}
                open={open === card.key}
                onOpen={
                  editable
                    ? () => {
                        setOpen(card.key);
                        setPicked(pilotOf(card));
                      }
                    : undefined
                }
                below={
                  <div className="flex flex-col gap-2">
                    <span className="text-body-sm font-semibold">
                      {planCardsText.pilot}
                    </span>
                    <div
                      role="group"
                      aria-label={planCardsText.pilot}
                      className="flex flex-wrap gap-1.5"
                    >
                      {members.map((m) => (
                        <FilterChip
                          key={m.personId}
                          pressed={picked === m.personId}
                          onClick={() => setPicked(m.personId)}
                        >
                          {m.name}
                        </FilterChip>
                      ))}
                    </div>
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={() => {
                          if (picked)
                            setPilots((all) => ({
                              ...all,
                              [card.key]: picked,
                            }));
                          setOpen(null);
                        }}
                      >
                        {planCardsText.save}
                      </Button>
                    </div>
                  </div>
                }
              />
            </li>
          );
        }),
    ]),
  ) as Record<PlanColumn, React.ReactNode[]>;

  return (
    <div className="flex max-w-[51.25rem] min-w-0 flex-col gap-6">
      <PlanColumns targetDate={context.targetDate} cards={byColumn} />
      {editable && (
        <div className="flex flex-col gap-2">
          <FormMessage kind="error">{error}</FormMessage>
          <div>
            <Button
              disabled={pending}
              aria-busy={pending || undefined}
              onClick={launch}
            >
              {pending ? t.launching : t.launch}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
