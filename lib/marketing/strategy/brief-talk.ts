// The Brief de sortie as questions of the conversation with PO (proto
// brief-questions.html, version 13, Sacha 14/12/2026): the two fields it
// asks — what the release puts forward (positioning) and whom it speaks to
// (audiences) — and what the Cadrage decided, said first in PO's recap
// (the release, the money and what is left, the aim, the success, what
// matters most), read by code. Client-safe.

import type { TalkQuestion } from "@/lib/brief-talk/types";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const w = talkWords.marketing;

export const MARKETING_TALK_KEYS = ["positioning", "audiences"] as const;
export type MarketingTalkKey = (typeof MARKETING_TALK_KEYS)[number];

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
