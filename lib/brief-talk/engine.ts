// The engine of the Brief in conversation (proto brief-questions.html,
// version 13): from the answers recorded — never from a log, never from the
// model — what PO says, what it asks now and what the thread shows. The
// thread never contradicts itself: it is computed again after every answer,
// an answer changed replaces its bubble in its place (« modifié »), one
// Brief read back, at the bottom. Coming back to the page starts again at
// the first question never asked. Pure, import-free but types (rule 6:
// the AI never produces a state).

import type { TalkEntry, TalkQuestion, TalkState } from "./types";

/** Answered, or passed: asked already. */
export const isAsked = (q: TalkQuestion) => q.value !== null || q.passed;

export function talkState(questions: TalkQuestion[]): TalkState {
  const recap = questions.filter((q) => q.fromPo);
  const recapConfirmed = !recap.some((q) => q.proposed);
  const recapCorrected = recap.some((q) => q.edited);
  const list = questions.filter((q) => q.ask && !q.fromPo);
  const asked = list.filter(isAsked);
  const missing = questions.filter((q) => q.missing);

  let phase: TalkState["phase"] = "end";
  let current: TalkQuestion | null = null;
  let repose = false;
  if (recap.length > 0 && !recapConfirmed) phase = "recap";
  else {
    const next = list.find((q) => !isAsked(q)) ?? null;
    if (next) {
      phase = "question";
      current = next;
    } else if (missing.length > 0) {
      // The list is done and a required answer is still missing: PO asks
      // the first one again, before the end.
      phase = "question";
      current = missing[0];
      repose = true;
    }
  }
  const index = current ? list.indexOf(current) : -1;
  const unasked = list.filter((q) => !isAsked(q)).length;
  const remaining = unasked || missing.length;

  const thread: TalkEntry[] = [
    {
      kind: "intro",
      items: recap.map((q) => ({
        key: q.key,
        topic: q.topic,
        text: q.phrase ?? q.text ?? "",
        edited: q.edited,
      })),
      // What is still to answer, now: never a count the thread outgrew.
      count: remaining,
    },
  ];
  // « Oui, c'est ça » only for what was confirmed as said, not corrected.
  if (recap.length > 0 && recapConfirmed && recap.some((q) => !q.edited))
    thread.push({ kind: "confirmed" });
  // The questions come after the recap is confirmed, in the list's order:
  // never an answer above « C'est bien ça ? ».
  for (const q of phase === "recap" ? [] : asked)
    thread.push({
      kind: "answer",
      key: q.key,
      question: q.question,
      text: q.value !== null ? q.text : null,
      items: q.value !== null ? q.items : null,
      passed: q.value === null,
      edited: q.edited,
    });
  if (repose) thread.push({ kind: "repose", count: missing.length });
  if (phase === "end") thread.push({ kind: "document" });

  return {
    phase,
    recap,
    recapConfirmed,
    recapCorrected,
    list,
    asked,
    missing,
    current,
    index,
    repose,
    remaining,
    thread,
  };
}

/**
 * The topics offered by « Corriger… » (the recap's lines) or « Modifier »
 * (every line of the Brief one can answer), in order.
 */
export const pickable = (questions: TalkQuestion[], all: boolean) =>
  questions.filter((q) => (all ? true : q.fromPo));

/** Two values the same: choosing the current answer again writes nothing. */
export const sameValue = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
