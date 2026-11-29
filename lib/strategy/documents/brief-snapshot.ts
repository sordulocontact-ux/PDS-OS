// The Brief de sortie as a snapshot (ticket Stratégie § 8 and § 9): what a
// version says, written once by the server from the strategy's data and
// stored in strategy_documents.content. Reviewers read it, V1 is frozen in
// it, its PDF is drawn from it; the live Brief page renders the same shape
// (built on the fly), so a version looks exactly like what was sent. Every
// figure, date and state is written by code (CLAUDE.md, rule 6). Internal:
// the budget is in it. Client-safe (pure).

import { z } from "zod";

import { formatEuros } from "@/lib/budget/types";
import { formatBriefDate } from "@/lib/framing/assess";
import { framing } from "@/lib/i18n/fr/framing";
import { strategy } from "@/lib/i18n/fr/strategy";
import { strategyBrief } from "@/lib/i18n/fr/strategy-brief";
import { strategyCalendar } from "@/lib/i18n/fr/strategy-calendar";
import { strategyDispositif } from "@/lib/i18n/fr/strategy-dispositif";
import { strategyKpis } from "@/lib/i18n/fr/strategy-kpis";
import { strategyPilot } from "@/lib/i18n/fr/strategy-pilot";
import type { Arbitration } from "@/lib/strategy/brief";
import { briefOutSchema } from "@/lib/strategy/brief-out";
import type { StrategyBudget } from "@/lib/strategy/budget";
import { isKpiMetric, kpiTracking } from "@/lib/strategy/kpis";
import { dayOffset } from "@/lib/strategy/calendar";
import { deliverableTitle } from "@/lib/strategy/deliverable-title";
import {
  STRATEGY_DIMENSIONS,
  type StrategyDimension,
} from "@/lib/strategy/dimensions";
import type { StrategyData } from "@/lib/strategy/queries";

const fr = {
  framing,
  strategy,
  strategyDispositif,
  strategyCalendar,
  strategyKpis,
  strategyBrief,
  strategyPilot,
};

const line = z.object({
  // Bold head (a name), then a muted tail; `warn`: still to arbitrate.
  head: z.string().nullable(),
  rest: z.string().nullable(),
  warn: z.boolean(),
});
const item = z.object({
  label: z.string().nullable(),
  value: z.string().nullable(),
  lines: z.array(line),
  // Said when there is neither a value nor a line.
  empty: z.string(),
});
const snapshotSchema = z.object({
  format: z.literal(1),
  generatedOn: z.string(),
  project: z.object({
    title: z.string(),
    artist: z.string(),
    kind: z.string(),
    releaseDate: z.string().nullable(),
  }),
  toDecide: z.array(
    z.object({
      key: z.string(),
      dimension: z.enum(STRATEGY_DIMENSIONS),
      text: z.string(),
      // MKT-S1-16: to accept by name before approving (older versions: none).
      critical: z.boolean().optional(),
      // Where it is settled outside the Stratégie (a legal action).
      href: z.string().optional(),
    }),
  ),
  sections: z.array(
    z.object({
      dimension: z.enum(STRATEGY_DIMENSIONS),
      toDecide: z.boolean(),
      items: z.array(item),
    }),
  ),
  // The proto's four blocks (lot 3 of the Stratégie, 19/10/2026); absent
  // from the versions written before.
  out: briefOutSchema.optional(),
});

export type SnapshotLine = z.infer<typeof line>;
export type SnapshotItem = z.infer<typeof item>;
export type BriefSnapshot = z.infer<typeof snapshotSchema>;

/** A stored content read back; null if it is not a Brief snapshot. */
export function briefSnapshotOf(value: unknown): BriefSnapshot | null {
  const parsed = snapshotSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

const number = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const joined = (parts: Array<string | null | undefined>) =>
  parts.filter(Boolean).join(" · ") || null;

type Family = keyof typeof fr.framing.needs.families;

export type SnapshotInput = {
  data: StrategyData;
  budget: StrategyBudget;
  toDecide: Arbitration[];
  project: { title: string; artist: string; kind: string };
  // "YYYY-MM-DD" in Paris.
  today: string;
};

/** The envelope as the Brief says it, in each of its four states. */
function envelopeLine(budget: StrategyBudget): string {
  const t = fr.strategyBrief.sections;
  const amount =
    budget.envelopeCents === null ? null : formatEuros(budget.envelopeCents);
  switch (budget.envelope) {
    case "undefined":
      return t.envelopeStates.undefined;
    case "zero":
      return budget.lineCount && budget.remainingCents !== null
        ? t.envelope(formatEuros(0), formatEuros(budget.remainingCents))
        : t.envelopeStates.zero;
    case "to_confirm":
      return t.envelopeStates.toConfirm(amount);
    case "set":
      return budget.lineCount && budget.remainingCents !== null
        ? t.envelope(amount ?? "", formatEuros(budget.remainingCents))
        : t.envelopeStates.set(amount ?? "");
  }
}

export function buildBriefSnapshot(input: SnapshotInput): BriefSnapshot {
  const { data, budget } = input;
  const t = fr.strategyBrief.sections;
  const kpiText = fr.strategyKpis;
  const parts = fr.strategyPilot.narrative.parts;
  const families = fr.framing.needs.families;
  const field = (key: "positioning" | "audiences" | "narrative") =>
    data.fields.find((f) => f.key === key)?.value ?? null;
  const text = (value: string | null): SnapshotItem => ({
    label: null,
    value,
    lines: [],
    empty: t.empty,
  });
  const people = new Map(data.members.map((m) => [m.personId, m.name]));
  const leverName = new Map(data.levers.map((l) => [l.id, l.label]));
  const channels = fr.strategyCalendar.channels;
  const kept = data.levers.filter(
    (l) => l.state === "selected" && l.review_status === "confirmed",
  );
  const open = data.levers.filter(
    (l) =>
      l.review_status !== "rejected" &&
      (l.state === "to_decide" || l.review_status === "proposed"),
  );
  const totals = (p: number, v: number, d: number, r: number) =>
    t.budgetTotals(
      formatEuros(p),
      formatEuros(v),
      formatEuros(d),
      formatEuros(r),
    );
  // Levers with nothing spent stay off the Brief (MKT-S1-12, MKT-S1-14).
  const spentLevers = budget.byLever.filter((l) => l.proposedCents > 0);
  const hiddenLevers = budget.byLever.length - spentLevers.length;

  const items: Record<StrategyDimension, SnapshotItem[]> = {
    // MKT-S1-05: the answer, then its structure (four parts, each public).
    positioning: [
      text(field("positioning")),
      ...data.positioningParts
        .filter((p) => p.value)
        .map((p) => ({
          label:
            fr.strategyPilot.positioning.parts[
              p.key as keyof typeof fr.strategyPilot.positioning.parts
            ],
          value: p.value,
          lines: [],
          empty: t.empty,
        })),
    ],
    audiences: [
      text(field("audiences")),
      ...(data.audiences.length
        ? [
            {
              label: null,
              value: null,
              empty: t.empty,
              lines: data.audiences.map((a) => ({
                head: `${a.segment} (${fr.strategyPilot.audiences.priorities[a.priority === "secondary" ? "secondary" : "primary"]})`,
                rest: joined([a.insight, a.channel]),
                warn: !a.insight || !a.channel,
              })),
            },
          ]
        : []),
    ],
    narrative: [
      // MKT-S1-06: the synthesis first, when there is one.
      ...(data.narrativeSummary.value
        ? [
            {
              label: t.narrativeSummary,
              value: data.narrativeSummary.value,
              lines: [],
              empty: t.empty,
            },
          ]
        : []),
      // A part left empty is not printed (recette 23/10, MKT-UX-003).
      ...data.narrativeParts
        .filter((p) => p.value)
        .map((p) => ({
          label: parts[p.key as keyof typeof parts],
          value: p.value,
          lines: [],
          empty: t.empty,
        })),
      {
        label: t.narrativeAngle,
        value: field("narrative"),
        lines: [],
        empty: t.empty,
      },
    ],
    levers: [
      {
        label: null,
        value: null,
        empty: t.leversNone,
        lines: [
          ...(Object.keys(families) as Family[]).flatMap((family) => {
            const labels = kept.filter((l) => l.family === family);
            return labels.length
              ? [
                  {
                    head: null,
                    rest: `${families[family]} : ${labels.map((l) => l.label).join(", ")}`,
                    warn: false,
                  },
                ]
              : [];
          }),
          ...open.map((l) => ({
            head: null,
            rest: fr.strategyBrief.toDecide.lever(l.label),
            warn: true,
          })),
        ],
      },
      // MKT-S1-07: « Dispositif retenu » apart from « Prérequis /
      // dépendances », read from the Juridique.
      ...(data.legalDependencies.length || data.legalNeeds.length
        ? [
            {
              label: t.dependencies,
              value: null,
              empty: t.empty,
              lines: [
                ...data.legalDependencies.map((d) => ({
                  head: d.label,
                  rest: joined([
                    d.responsibleName,
                    d.dueOn ? formatBriefDate(d.dueOn) : null,
                    fr.strategyDispositif.legal.source,
                  ]),
                  warn: d.status === "blocked",
                })),
                ...data.legalNeeds.map((n) => ({
                  head: n.label,
                  rest: fr.strategyDispositif.legal.source,
                  warn: false,
                })),
              ],
            },
          ]
        : []),
    ],
    deliverables: [
      {
        label: null,
        value: null,
        empty: t.deliverablesNone,
        lines: data.deliverables.map((d) => ({
          head: deliverableTitle(d.title, d.quantity),
          rest: joined([
            d.lever_id ? leverName.get(d.lever_id) : null,
            d.assignee_person_id ? people.get(d.assignee_person_id) : null,
            d.due_date ? formatBriefDate(d.due_date) : null,
          ]),
          warn: false,
        })),
      },
    ],
    calendar: [
      {
        label: null,
        value: null,
        empty: t.milestonesNone,
        lines: data.milestones.map((m) => ({
          head: data.referenceDate
            ? fr.strategy.calendar.dayOffset(
                dayOffset(m.occurs_on, data.referenceDate),
              )
            : null,
          rest: joined([
            m.title,
            formatBriefDate(m.occurs_on),
            channels[m.channel as keyof typeof channels] ?? m.channel,
          ]),
          warn: false,
        })),
      },
    ],
    budget: [
      {
        label: null,
        // No expense: the envelope's own state says the budget (MKT-S1-02).
        value: budget.lineCount
          ? totals(
              budget.proposedCents,
              budget.validatedCents,
              budget.toDecideCents,
              budget.realCents,
            )
          : null,
        empty: t.empty,
        lines: [
          {
            head: null,
            rest: envelopeLine(budget),
            warn:
              budget.envelope === "to_confirm" ||
              budget.envelope === "undefined" ||
              (budget.restCents !== null && budget.restCents < 0),
          },
          ...(budget.lineCount &&
          budget.remaining.forecast !== null &&
          budget.remaining.validated !== null &&
          budget.remaining.real !== null
            ? [
                {
                  head: null,
                  rest: t.remainders(
                    formatEuros(budget.remaining.forecast),
                    formatEuros(budget.remaining.validated),
                    formatEuros(budget.remaining.real),
                  ),
                  warn: budget.remaining.validated < 0,
                },
              ]
            : []),
          ...spentLevers.map((l) => ({
            head: l.label,
            rest: totals(
              l.proposedCents,
              l.validatedCents,
              l.toDecideCents,
              l.realCents,
            ),
            warn: l.toDecideCents > 0,
          })),
          ...(hiddenLevers > 0
            ? [{ head: null, rest: t.hiddenZero(hiddenLevers), warn: false }]
            : []),
        ],
      },
    ],
    objectives: [
      {
        label: t.objective,
        value: data.strategicObjective.value,
        lines: [],
        empty: t.empty,
      },
      {
        label: null,
        value: null,
        empty: t.kpisNone,
        lines: data.objectives.map((o) => ({
          head: o.label,
          rest: joined([
            o.kind === "qualitative"
              ? t.qualitative
              : o.target === null
                ? t.noTarget
                : t.target(
                    [number.format(o.target), o.unit].filter(Boolean).join(" "),
                  ),
            o.due_on ? formatBriefDate(o.due_on) : null,
            // Metric and source said plainly (MKT-S1-03).
            o.kind === "qualitative"
              ? null
              : [
                  isKpiMetric(o.metric) ? kpiText.metrics[o.metric] : null,
                  kpiText.tracking[
                    kpiTracking(
                      isKpiMetric(o.metric) ? o.metric : null,
                      o.source,
                    )
                  ],
                ]
                  .filter(Boolean)
                  .join(", "),
          ]),
          warn: false,
        })),
      },
    ],
  };

  const flagged = new Set(input.toDecide.map((a) => a.dimension));
  return {
    format: 1,
    generatedOn: input.today,
    project: { ...input.project, releaseDate: data.referenceDate },
    toDecide: input.toDecide,
    sections: STRATEGY_DIMENSIONS.map((dimension) => ({
      dimension,
      toDecide: flagged.has(dimension),
      items: items[dimension],
    })),
  };
}
