// The Brief de sortie as questions of the conversation with PO (proto
// brief-questions.html, version 13, Sacha 14/12/2026): the two fields it
// asks — what the release puts forward (positioning) and whom it speaks to
// (audiences) — then the rétroplanning, the last question (Sacha 16/12/2026:
// « sinon on l'oublie »); what the Cadrage decided is said first, in its own
// recap (the release, the money and what is left, the aim, the success,
// what matters most), read by code. Client-safe.

import type { TalkQuestion } from "@/lib/brief-talk/types";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const w = talkWords.marketing;

export const MARKETING_TALK_KEYS = ["positioning", "audiences"] as const;
export type MarketingTalkKey = (typeof MARKETING_TALK_KEYS)[number];

/** The rétroplanning's question: the Planche itself on its screen. */
export const PLANNING_KEY = "planning";

export type MarketingTalkFacts = {
  fromPo: boolean;
  edited: boolean;
  passed: boolean;
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function marketingTalkQuestions(
  brief: BriefData,
  facts: Partial<Record<MarketingTalkKey, MarketingTalkFacts>>,
): TalkQuestion[] {
  const fields = {
    positioning: brief.positioning,
    audiences: brief.audience.field,
  };
  return MARKETING_TALK_KEYS.map((key) => {
    const field = fields[key];
    const value =
      key === "audiences" ? brief.audience.value : (field?.value ?? null);
    const p = field?.provenance;
    const x = facts[key];
    return {
      key,
      topic: w.topics[key],
      question: w.questions[key],
      example: w.examples[key],
      kind: "text",
      options: [],
      noneLabel: null,
      value: value ? { kind: "text", text: value } : null,
      text: value,
      items: null,
      phrase: value ? lowerFirst(value) : null,
      quote:
        (p?.kind === "call" || p?.kind === "voice") && p.quote ? p.quote : null,
      required: true,
      ask: true,
      fromPo: Boolean(x?.fromPo) && value !== null,
      proposed: field?.status === "proposed",
      missing: value === null,
      passed: Boolean(x?.passed),
      edited: Boolean(x?.edited),
    } satisfies TalkQuestion;
  });
}

/** What holds « Continuer » on the rétroplanning: the rule of « Envoyer »
 * (BriefView, sendMarketingBrief) — an action at least, no proposal of PO
 * left to keep or remove. */
export function planningProblem(brief: BriefData): string | null {
  const e = marketingStrategy.errors;
  const proposals = brief.rows.filter((r) => r.ref.kind === "proposal").length;
  if (brief.rows.length === 0) return e.actions;
  return proposals > 0 ? e.proposals(proposals) : null;
}

/**
 * The rétroplanning as the last question. Answered once the person has
 * continued from it (`confirmed`, the visit's state: nothing is recorded,
 * the Planche writes by its own gestures) and the rule above holds; missing
 * as long as it does not — the same rule as « Envoyer ». Its title is the
 * planning's instruction (« Ajoutez les actions… », « Placez chaque
 * action… »), else a check. Never passed: the send needs an action.
 */
export function planningQuestion(
  brief: BriefData,
  confirmed: boolean,
): TalkQuestion {
  const rows = brief.rows.length;
  const undated = brief.rows.filter(
    (r) => r.offsetDays === null && !r.date,
  ).length;
  const problem = planningProblem(brief);
  const text = confirmed && !problem ? w.planningCount(rows) : null;
  return {
    key: PLANNING_KEY,
    topic: w.topics.planning,
    question: w.planning(rows, undated) ?? w.questions.planning,
    example: null,
    kind: "text",
    options: [],
    noneLabel: null,
    value: text ? { kind: "text", text } : null,
    text,
    items: null,
    phrase: text,
    quote: null,
    required: true,
    ask: true,
    fromPo: false,
    proposed: false,
    missing: problem !== null,
    passed: false,
    edited: false,
  };
}

/** What the Cadrage decided, in words (the recap's first lines, the
 * document's « Décidé au Cadrage »). Only what is known. */
export function decidedFacts(brief: BriefData) {
  const f = w.facts;
  const dated = brief.releases.filter((r) => r.date);
  const releases =
    dated.length > 1
      ? dated.map(
          (r) => `${r.name} : ${lowerFirst(formatDay(r.date as string))}`,
        )
      : [];
  const single = dated.length === 1 ? formatDay(dated[0].date as string) : null;
  const money =
    brief.envelopeCents !== null
      ? [
          formatAmount(brief.envelopeCents),
          brief.restCents !== null
            ? f.rest(formatAmount(brief.restCents))
            : null,
        ]
          .filter(Boolean)
          .join(", ")
      : null;
  const kpis =
    brief.kpis
      .map((k) => [k.target, k.metric, k.period].filter(Boolean).join(" "))
      .filter(Boolean)
      .join(" ; ") || null;
  const all = [
    {
      key: "release",
      topic: releases.length ? f.releases : f.release,
      text: single ?? (releases.join(" ; ") || null),
    },
    { key: "money", topic: f.money, text: money },
    { key: "objective", topic: f.objective, text: brief.objective },
    { key: "kpis", topic: f.kpis, text: kpis },
    { key: "priority", topic: f.priority, text: brief.priority },
  ];
  return all.flatMap((x) => (x.text ? [{ ...x, text: x.text }] : []));
}
