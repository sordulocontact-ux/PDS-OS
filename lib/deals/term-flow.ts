// The step-by-step definition of a deal's empty terms (proto
// docs/protos/negociation-deal.html, v3 « Pas à pas »): for each format the
// screens of its question (answers as tiles when the term has usual ones,
// the field it asks for), what an answer makes (lib/deals/term-flow-value.ts).
// The choices say where they stand against the validated objective, computed
// from it (rule 6): none is written by hand. Client-safe.

import type { DealObjective } from "@/lib/deals/objective";
import { RIGHTS_PUBLISHERS, RIGHTS_ROLES } from "@/lib/deals/term-rights";
import type { DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { FULL, formatShare } from "@/lib/legal/splits/shares";
import { formatAmount } from "@/lib/utils/money";

const t = dealNegotiation.define;
const rights = dealTerms.rights;

/** The key of the answer that opens its own field (« Autre répartition »). */
export const OTHER = "other";

export type FlowChoice = {
  key: string;
  label: string;
  sub: string | null;
  // Out of the objective, in the warning tone under the tile.
  warn: string | null;
};

export type FlowField = {
  label: string | null;
  suffix: string | null;
  long: boolean;
  placeholder: string | null;
};

/** One screen of a term's question. */
export type FlowStep = {
  // What this screen asks when the term has several (the artist's rights).
  caption: string | null;
  choices: FlowChoice[];
  // The field it asks for, according to the choice made.
  field: (pick: string | null) => FlowField | null;
  // The choice that names a person of the Réseau (« Autre éditeur »).
  contactOn: string | null;
};

export type FlowContext = { artist: string; objective: DealObjective | null };

const choice = (
  key: string,
  label: string,
  sub: string | null = null,
  warn: string | null = null,
): FlowChoice => ({ key, label, sub, warn });

const other = (label: string) => choice(OTHER, label);
const noField = () => null;
const word = (patch: Partial<FlowField> = {}): FlowField => ({
  label: null,
  suffix: null,
  long: false,
  placeholder: null,
  ...patch,
});
const step = (
  choices: FlowChoice[],
  field: FlowStep["field"] = noField,
  extra: Partial<Pick<FlowStep, "caption" | "contactOn">> = {},
): FlowStep => ({
  caption: extra.caption ?? null,
  choices,
  field,
  contactOn: extra.contactOn ?? null,
});

const pct = (units: number) => Math.round(units / (FULL / 100));

/** The shares offered for PDS's part of the master: the objective's top, its
 * middle, its bottom, then one notch under (so « sous l'objectif » shows on
 * a tile); without an objective, the usual ones. */
function sharePresets(objective: DealObjective | null): number[] {
  if (!objective) return [70, 60, 50, 40];
  const hi = pct(objective.pds.max);
  const lo = pct(objective.pds.min);
  const mid = Math.round((hi + lo) / 2 / 5) * 5;
  const list = [hi, mid, lo, lo - 5].filter((x) => x > 0 && x < 100);
  return [...new Set(list)].sort((a, b) => b - a);
}

function masterStep({ artist, objective }: FlowContext): FlowStep {
  const choices = sharePresets(objective).map((x) => {
    const units = x * (FULL / 100);
    const below = objective !== null && units < objective.pds.min;
    return choice(
      String(units),
      t.master.pds(formatShare(units)),
      t.master.rest(artist, formatShare(FULL - units)),
      below
        ? dealObjective.check.belowShare(formatShare(objective.pds.min))
        : null,
    );
  });
  return step([...choices, other(t.otherShare)], (pick) =>
    pick === OTHER ? word({ label: t.fields.pdsShare, suffix: "%" }) : null,
  );
}

function advanceStep({ objective }: FlowContext): FlowStep {
  const max = objective?.advanceMaxCents ?? null;
  const asked = (): [string | null, string | null] =>
    !objective
      ? [null, null]
      : max === null
        ? [null, t.advance.outside]
        : [t.advance.upTo(formatAmount(max)), null];
  const [sub, warn] = asked();
  return step(
    [
      choice(
        "none",
        t.advance.none,
        objective ? dealObjective.check.within : null,
      ),
      choice("advance", t.advance.advance, sub, warn),
      choice("fee", t.advance.fee, sub, warn),
    ],
    (pick) =>
      pick === "advance" || pick === "fee"
        ? word({ label: t.fields.amount, suffix: "€" })
        : null,
  );
}

function textStep(term: DealTerm, { artist }: FlowContext): FlowStep {
  const presets: Record<string, [string[], string]> = {
    credits: [[t.creditsDefault(artist)], t.otherThing],
    territories: [[...t.territories], t.otherThing],
    duration: [[...t.durations], t.otherDuration],
  };
  const preset = presets[term.key];
  if (!preset)
    return step([], () =>
      word({
        long: true,
        placeholder: term.key === "promo" ? t.fields.promoExample : null,
      }),
    );
  const [list, label] = preset;
  return step([...list.map((x) => choice(x, x)), other(label)], (pick) =>
    pick === OTHER ? word() : null,
  );
}

function rightsSteps(): FlowStep[] {
  return [
    step(
      RIGHTS_ROLES.map((r) => choice(r, rights.roles[r])),
      noField,
      { caption: rights.role },
    ),
    step([], () => word({ suffix: rights.suffix, label: rights.creator }), {
      caption: rights.creator,
    }),
    step(
      RIGHTS_PUBLISHERS.map((p) => choice(p, rights.publishers[p])),
      noField,
      { caption: rights.publisher, contactOn: "other" },
    ),
  ];
}

/** The screens of a term's question, in order. */
export function flowSteps(term: DealTerm, ctx: FlowContext): FlowStep[] {
  switch (term.format) {
    case "rights":
      return rightsSteps();
    case "parties":
      return [masterStep(ctx)];
    case "money":
      return [advanceStep(ctx)];
    case "percent":
      return [
        step(
          [
            ...t.royalties.map((x) =>
              choice(String(x * (FULL / 100)), `${x} %`),
            ),
            other(t.otherPart),
          ],
          (pick) =>
            pick === OTHER
              ? word({ label: t.fields.royalties, suffix: "%" })
              : null,
        ),
      ];
    case "amount":
      return [step([], () => word({ label: t.fields.amount, suffix: "€" }))];
    case "yesno":
      return [
        step(
          [choice("yes", deals.terms.yes), choice("no", deals.terms.no)],
          (pick) =>
            pick === "yes"
              ? word({
                  label: t.fields.detail,
                  placeholder: t.fields.detailPlaceholder,
                })
              : null,
        ),
      ];
    case "text":
    case "custom":
      return [textStep(term, ctx)];
  }
}
