"use client";

import { useMemo, useState } from "react";

import { useTermsFlow, type TermsFlow } from "@/components/deals/terms-flow";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { setDealTerm } from "@/lib/deals/term-actions";
import {
  flowSteps,
  type FlowContext,
  type FlowStep,
} from "@/lib/deals/term-flow";
import {
  stepError,
  valueOfDrafts,
  type FlowDraft,
} from "@/lib/deals/term-flow-value";
import { draftsOfTerm } from "@/lib/deals/term-flow-draft";
import { termLabel } from "@/lib/deals/term-format";
import type { DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";

const t = dealNegotiation.define;

type State = {
  // The term, and the screen of its question (the artist's rights have three).
  i: number;
  sub: number;
  drafts: FlowDraft[];
  done: Record<string, "set" | "skip">;
};

/**
 * The step-by-step definition of the empty terms: one term at a time, each
 * answer written at once by the term's own Server Action (`setDealTerm`,
 * under RLS) so the page behind fills in as one goes; « Passer » keeps the
 * term for later. The terms are those the flow started with; each answer is
 * checked by the code (lib/deals/term-flow-value.ts) before it is written.
 */
export function useTermDefine(
  flow: TermsFlow,
  terms: DealTerm[],
  dealId: string,
  ctx: FlowContext,
) {
  const flows = useTermsFlow();
  const list = useMemo(
    () =>
      flow.keys.flatMap((key) => {
        const term = terms.find((x) => x.key === key);
        return term ? [term] : [];
      }),
    [flow.keys, terms],
  );
  const stepsOf = (term: DealTerm) => flowSteps(term, ctx);
  const draftsFor = (i: number) => draftsOfTerm(list[i], stepsOf(list[i]));
  const [state, setState] = useState<State>(() => ({
    i: 0,
    sub: 0,
    drafts: draftsFor(0),
    done: {},
  }));
  const [problem, setProblem] = useState<string | null>(null);

  const { i, sub, drafts, done } = state;
  const term = list[i];
  const steps: FlowStep[] = stepsOf(term);
  const step = steps[sub];

  const open = (to: number, nextDone = done) => {
    setProblem(null);
    setState({ i: to, sub: 0, drafts: draftsFor(to), done: nextDone });
  };
  const finish = (nextDone: State["done"]) => {
    const set = Object.entries(nextDone).filter(([, v]) => v === "set");
    const skipped = Object.entries(nextDone).filter(([, v]) => v === "skip");
    flows?.finish(
      t.banner(set.length, skipped.length),
      set.map(([key]) => key),
    );
  };
  const advance = (nextDone: State["done"]) =>
    i < list.length - 1 ? open(i + 1, nextDone) : finish(nextDone);

  const write = useWriteSubmit(
    () => advance({ ...done, [term.key]: "set" }),
    "",
  );

  const setDraft = (patch: Partial<FlowDraft>) => {
    setProblem(null);
    write.setError(null);
    setState({
      ...state,
      drafts: drafts.map((d, k) => (k === sub ? { ...d, ...patch } : d)),
    });
  };

  const proceed = () => {
    const wrong = stepError(term, steps, sub, drafts[sub]);
    if (wrong) return setProblem(wrong);
    if (sub < steps.length - 1) {
      setProblem(null);
      return setState({ ...state, sub: sub + 1 });
    }
    const value = valueOfDrafts(term, drafts, ctx);
    if (!value) return setProblem(t.need);
    write.run(() => setDealTerm({ dealId, key: term.key, value }));
  };
  const pass = () => advance({ ...done, [term.key]: "skip" });
  const previous = () => {
    setProblem(null);
    if (sub > 0) setState({ ...state, sub: sub - 1 });
    else if (i > 0) open(i - 1);
  };

  return {
    term,
    label: termLabel(term),
    steps,
    step,
    sub,
    draft: drafts[sub],
    segments: list.map((x) => ({
      key: x.key,
      topic: termLabel(x),
      done: done[x.key] !== undefined,
    })),
    canGoBack: i > 0 || sub > 0,
    error: problem ?? write.error,
    busy: write.pending,
    go: (key: string) =>
      open(
        Math.max(
          0,
          list.findIndex((x) => x.key === key),
        ),
      ),
    setDraft,
    proceed,
    pass,
    previous,
  };
}
