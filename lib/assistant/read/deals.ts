import "server-only";

import { tool } from "ai";
import { z } from "zod";

import { formatDay } from "@/lib/assistant/facts";
import {
  capped,
  readFailed,
  type ReadResult,
} from "@/lib/assistant/read/target";
import type { Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { foldName } from "@/lib/assistant/fuzzy-name";
import { dealName } from "@/lib/deals/names";
import {
  advanceText,
  isObjectiveStatus,
  rangeText,
  restOf,
  restText,
} from "@/lib/deals/objective";
import { loadMemoCircuits } from "@/lib/deals/memo-circuit-queries";
import { memoStep, type MemoStep } from "@/lib/deals/memo-step";
import { loadDeals } from "@/lib/deals/queries";
import {
  formatTermValue,
  parseTermValue,
  termLabel,
} from "@/lib/deals/term-format";
import { termOf } from "@/lib/deals/terms";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { deals } from "@/lib/i18n/fr/deals";
import { todayInParis } from "@/lib/insights/dates";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { createClient } from "@/lib/supabase/server";

const fr = { deals };
const MAX_SHOWN = 15;
// The stages where the deal memo has a step of its circuit.
const MEMO_STAGES = ["negotiation", "agreement", "contracting"];
// The stages before the accord, where a deal's date limit still matters.
const DUE_STAGES = ["to_contact", "call_planned", "negotiation"];

/** The deals the user may see (BIZ 4), with their stage, negotiator, next
 * action, follow-up and the terms written so far; `name` keeps the deals of
 * an artist, a title or a project. Read with the user's session (RLS). */
export async function readDeals(
  access: Access,
  name: string | null,
): Promise<ReadResult> {
  const t = fr.deals.po;
  const { deals: all } = await loadDeals(access);
  const today = todayInParis();
  const wanted = name ? foldName(name) : null;
  const kept = wanted
    ? all.filter((d) =>
        foldName([dealName(d), d.projectTitle ?? ""].join(" ")).includes(
          wanted,
        ),
      )
    : all.filter((d) => d.stage !== "signed" && d.stage !== "abandoned");
  const shown = kept.slice(0, MAX_SHOWN);
  const supabase = await createClient();
  const ids = shown.map((d) => d.id);
  const [
    { data: terms },
    { data: calls },
    { data: proposals },
    { data: memos },
    { data: objectives },
  ] = ids.length
    ? await Promise.all([
        supabase
          .from("deal_terms")
          .select("deal_id, term_key, value, state")
          .in("deal_id", ids),
        // BIZ 6: its calls and PO's proposals still waiting.
        supabase.from("calls").select("deal_id").in("deal_id", ids),
        supabase
          .from("deal_call_proposals")
          .select("deal_id")
          .in("deal_id", ids)
          .eq("status", "proposed"),
        // BIZ 7: its deal memos, the latest first.
        supabase
          .from("deal_memos")
          .select(
            "deal_id, number, status, source, submitted_at, changes_reason, sent_at, sent_channel, sent_on, recipient_name, reply_kind, reply_text, reply_source",
          )
          .in("deal_id", ids)
          .order("number", { ascending: false }),
        // The negotiation objective: the versions the reader may see (the
        // negotiator: the validated ones only), the latest first.
        supabase
          .from("deal_objectives")
          .select(
            "deal_id, number, status, pds_min, pds_max, advance_max_cents, credits, why, parties:deal_objective_parties(position, share_min, share_max, contact:network_contacts!deal_objective_parties_contact_same_org(name))",
          )
          .in("deal_id", ids)
          .order("number", { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }, { data: [] }];
  // The memo's circuit (who sends it, where it stands): the same reading as
  // the deal's page, with the reader's session (« À traiter »).
  const circuits = await loadMemoCircuits(
    shown.filter((d) => MEMO_STAGES.includes(d.stage)).map((d) => d.id),
  );
  const stepLines = (d: (typeof shown)[number]): string[] => {
    const line = stepLine(d);
    return line ? [line] : [];
  };
  const stepLine = (d: (typeof shown)[number]): string | null => {
    const circuit = circuits.get(d.id);
    if (!circuit) return null;
    const step: MemoStep | null = memoStep(
      {
        stage: d.stage,
        agreementStatus: d.agreementStatus,
        negotiatorId: d.assignee?.id ?? null,
        ownerId: d.projectOwnerId,
      },
      circuit.memo,
      circuit.sender?.id ?? null,
    );
    if (!step) return null;
    const c = dealMemos.circuit;
    const memo = memoOf(d.id);
    const counterpart =
      memo?.recipient_name || d.counterpartName || c.page.theirSide;
    const who =
      step.actor === "direction"
        ? c.page.direction
        : step.actor === "counterpart"
          ? counterpart
          : step.actor === "sender"
            ? (circuit.sender?.name ?? d.assignee?.name ?? c.page.direction)
            : step.actor === "owner"
              ? (d.projectOwnerName ?? c.page.direction)
              : (d.assignee?.name ?? c.page.direction);
    const act =
      step.id === "recap"
        ? step.again
          ? c.acts.recapAgain
          : c.acts.recap
        : step.id === "send"
          ? c.acts.send(counterpart)
          : step.id === "reply"
            ? c.acts.reply(counterpart)
            : c.acts[step.id];
    return c.page.waitFor(who, act);
  };
  const memoOf = (id: string) =>
    (memos ?? []).find((memo) => memo.deal_id === id);
  // The latest memo, then its circuit by e-mail: received, shown to the
  // direction, changes asked, the agreement sent back.
  const memoLines = (id: string): string[] => {
    const memo = memoOf(id);
    if (!memo) return [];
    const r = dealMemos.read;
    return [
      t.memo(memo.number, memo.status === "validated"),
      memo.source !== "pds" ? r.received : null,
      memo.submitted_at ? r.submitted : null,
      memo.changes_reason ? r.changes(memo.changes_reason) : null,
      memo.sent_at ? r.sent : null,
      memo.sent_at && memo.sent_channel && memo.sent_channel !== "email"
        ? dealMemos.circuit.statuses.sentOtherwise(
            dealMemos.circuit.other.channels[
              memo.sent_channel as keyof typeof dealMemos.circuit.other.channels
            ] ?? memo.sent_channel,
          )
        : null,
      // The counterpart's answer, as a person noted or confirmed it.
      memo.reply_kind === "confirmed"
        ? dealMemos.circuit.statuses.confirmedBy(
            memo.recipient_name || dealMemos.circuit.page.theirSide,
          )
        : memo.reply_kind === "changes_requested"
          ? `${dealMemos.circuit.statuses.changesBy(
              memo.recipient_name || dealMemos.circuit.page.theirSide,
            )}${memo.reply_text ? ` : « ${memo.reply_text} »` : ""}.`
          : null,
    ].filter((line): line is string => Boolean(line));
  };
  // The objective as the reader sees it: its latest version.
  const objectiveLines = (id: string, artist: string | null): string[] => {
    const o = (objectives ?? []).find((row) => row.deal_id === id);
    if (!o || !isObjectiveStatus(o.status)) return [];
    const po = dealObjective.po;
    const parties = [...o.parties].sort((a, b) => a.position - b.position);
    const ranges = parties.map((p) => ({ min: p.share_min, max: p.share_max }));
    const pds = { min: o.pds_min, max: o.pds_max };
    const rest = restText(restOf([pds, ...ranges]));
    return [
      po.line(dealObjective.badges[o.status].toLowerCase(), [
        po.pds(rangeText(pds)),
        ...parties.map((p, i) =>
          po.party(p.contact?.name ?? "", rangeText(ranges[i])),
        ),
        ...(parties.length > 0 && rest
          ? [po.rest(artist ?? dealObjective.artistFallback, rest)]
          : []),
        advanceText(o.advance_max_cents),
        ...(o.credits ? [po.credits(o.credits)] : []),
        ...(o.why ? [po.why(o.why)] : []),
      ]),
    ];
  };
  const countOf = (rows: { deal_id: string | null }[] | null, id: string) =>
    (rows ?? []).filter((row) => row.deal_id === id).length;
  return {
    facts: [
      t.count(kept.length),
      ...shown.flatMap((d) => [
        t.line(
          // A label or brand deal says its kind (« Universal · Jay · Label »).
          d.kind === "music"
            ? dealName(d)
            : `${dealName(d)} · ${fr.deals.kinds[d.kind]}`,
          fr.deals.stages[d.stage],
          d.assignee?.name ?? t.unassigned,
        ),
        ...(d.nextAction
          ? [
              t.next(
                d.nextAction,
                d.nextActionOn ? formatDay(d.nextActionOn) : null,
              ),
            ]
          : []),
        // One date since 24/11/2026: said once when it is the action's.
        ...(d.followUpOn && d.followUpOn !== d.nextActionOn
          ? [t.followUp(formatDay(d.followUpOn))]
          : []),
        // The date its negotiator answers by, while its accord is awaited.
        ...(d.dueOn && DUE_STAGES.includes(d.stage)
          ? [t.due(formatDay(d.dueOn), d.dueOn < today)]
          : []),
        // How a stopped deal ended (a deal stopped before 04/12 reads « other »).
        ...(d.stage === "abandoned" && d.outcome
          ? [t.outcome(pdsMic.outcomes[d.outcome])]
          : []),
        ...(d.abandonReason ? [t.abandoned(d.abandonReason)] : []),
        ...objectiveLines(d.id, d.artistName),
        ...memoLines(d.id),
        ...stepLines(d),
        ...(countOf(calls, d.id) > 0
          ? [t.calls(countOf(calls, d.id), countOf(proposals, d.id))]
          : []),
        ...(terms ?? [])
          .filter((row) => row.deal_id === d.id)
          .flatMap((row) => {
            const term = termOf(d.kind, row.term_key);
            const parsed = term ? parseTermValue(term.format, row.value) : null;
            const value = term ? formatTermValue(term.format, parsed) : null;
            const state =
              fr.deals.terms.states[
                row.state as keyof typeof fr.deals.terms.states
              ];
            return value && state
              ? [
                  t.term(
                    termLabel({
                      key: row.term_key,
                      format: term?.format ?? "text",
                      value: parsed,
                    }),
                    value,
                    state,
                  ),
                ]
              : [];
          }),
      ]),
      ...capped(kept.length, MAX_SHOWN),
    ],
    sources: shown.map((d) => ({
      label: dealName(d),
      href: routes.deal(d.id),
    })),
    ...(kept.length === 0 ? { gap: "missing" as const } : {}),
  };
}

export function dealsTool(access: Access) {
  return tool({
    description:
      "Lit les deals (négociations du module Business) que l'utilisateur peut voir : étape, qui négocie, prochaine action, relance, objectif de négociation, termes négociés. Sans nom : les deals en cours. À appeler pour « où en est le deal de Nadia ? », « quels deals dois-je relancer ? ».",
    inputSchema: z.object({
      name: z
        .string()
        .max(120)
        .optional()
        .describe("Un artiste, un titre ou un projet, pour un deal précis"),
    }),
    execute: async ({ name }) => {
      try {
        return await readDeals(access, name?.trim() || null);
      } catch (error) {
        console.error("readDeals:", error);
        return readFailed();
      }
    },
  });
}
