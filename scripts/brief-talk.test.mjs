// The Brief in conversation with PO (lib/brief-talk/): the state computed
// from the answers recorded — the recap, the question to ask, the thread
// that never contradicts itself — and the measure said in three steps.
// Node runs the TypeScript files as is:
//   pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { talkState } from "../lib/brief-talk/engine.ts";
import { measureAnswer, pencilAct } from "../lib/brief-talk/pencil.ts";
import { talkWords } from "../lib/i18n/fr/brief-talk.ts";

const q = (key, over = {}) => ({
  key,
  topic: key,
  question: `${key} ?`,
  example: null,
  kind: "text",
  options: [],
  noneLabel: null,
  value: null,
  text: null,
  items: null,
  phrase: null,
  quote: null,
  required: true,
  ask: true,
  fromPo: false,
  proposed: false,
  missing: true,
  passed: false,
  edited: false,
  ...over,
});
const said = (text) => ({
  value: { kind: "text", text },
  text,
  missing: false,
});
const heard = (text) => ({ ...said(text), fromPo: true, proposed: true });

test("opens on the recap while what PO understood is not confirmed", () => {
  const s = talkState([
    q("date", heard("Ven. 26/02/2027")),
    q("money"),
    q("goal", heard("Faire connaître")),
  ]);
  assert.equal(s.phase, "recap");
  assert.deepEqual(
    s.thread[0].items.map((i) => i.key),
    ["date", "goal"],
  );
  // The answers PO misses: the questions it will ask, not the recap.
  assert.equal(s.thread[0].count, 1);
  assert.equal(s.thread.length, 1);
});

test("without anything understood, PO asks the first question at once", () => {
  const s = talkState([q("money"), q("win")]);
  assert.equal(s.phase, "question");
  assert.equal(s.current.key, "money");
  assert.equal(s.index, 0);
  assert.deepEqual(s.thread[0].items, []);
});

test("confirmed, the recap gets its « Oui, c'est ça » and the next question is the first never asked", () => {
  const s = talkState([
    q("date", { ...heard("Ven. 26/02/2027"), proposed: false }),
    q("money", { passed: true }),
    q("win"),
    q("ready", { required: false, missing: false }),
  ]);
  assert.equal(s.phase, "question");
  assert.equal(s.current.key, "win");
  assert.equal(s.index, 1);
  assert.deepEqual(
    s.thread.map((e) => e.kind),
    ["intro", "confirmed", "answer"],
  );
  assert.equal(s.thread[2].passed, true);
  assert.equal(s.remaining, 2);
});

test("a recap corrected entirely does not say « Oui, c'est ça »", () => {
  const s = talkState([
    q("goal", { ...said("Autre but"), fromPo: true, edited: true }),
  ]);
  assert.equal(s.recapConfirmed, true);
  assert.equal(s.recapCorrected, true);
  assert.ok(!s.thread.some((e) => e.kind === "confirmed"));
});

test("a required question passed is asked again before the end, without a counter", () => {
  const s = talkState([
    q("money", { passed: true }),
    q("win", said("1 000 000 écoutes")),
  ]);
  assert.equal(s.phase, "question");
  assert.equal(s.current.key, "money");
  assert.equal(s.repose, true);
  assert.equal(s.thread.at(-1).kind, "repose");
  assert.equal(s.thread.at(-1).count, 1);
  assert.equal(s.remaining, 1);
});

test("an optional question passed does not hold the end", () => {
  const s = talkState([
    q("money", said("30 000 €")),
    q("ready", { required: false, missing: false, passed: true }),
  ]);
  assert.equal(s.phase, "end");
  assert.equal(s.thread.at(-1).kind, "document");
  // One Brief read back, at the bottom: the answers stay in their place.
  assert.deepEqual(
    s.thread.map((e) => e.kind),
    ["intro", "answer", "answer", "document"],
  );
});

test("an answer changed replaces its bubble in its place, marked « modifié »", () => {
  const before = talkState([
    q("money", said("20 000 €")),
    q("win", said("1 000 000")),
  ]);
  const after = talkState([
    q("money", { ...said("30 000 €"), edited: true }),
    q("win", said("1 000 000")),
  ]);
  assert.equal(before.thread.length, after.thread.length);
  assert.equal(after.thread[1].key, "money");
  assert.equal(after.thread[1].text, "30 000 €");
  assert.equal(after.thread[1].edited, true);
});

test("a question PO understood is never asked, even when it still holds the send", () => {
  const s = talkState([
    q("win", {
      ...heard("un million d'écoutes"),
      proposed: false,
      missing: true,
    }),
    q("money", said("30 000 €")),
  ]);
  assert.deepEqual(
    s.list.map((x) => x.key),
    ["money"],
  );
  assert.equal(s.current.key, "win");
  assert.equal(s.repose, true);
});

test("the measure: one replaced, one added, the same as now writes nothing", () => {
  const now = {
    kind: "measures",
    measures: [{ target: 1000000, metric: "écoutes", period: "3 mois" }],
  };
  const question = q("win", { kind: "measure", value: now });
  const draft = {
    sub: 2,
    picks: [],
    metric: "écoutes",
    target: "1 000 000",
    period: "3 mois",
    adding: false,
    deadlineKind: null,
    deadlineLabel: null,
  };
  assert.deepEqual(measureAnswer(question, draft, "3 mois"), { type: "keep" });
  assert.deepEqual(measureAnswer(question, draft, "6 mois").answer.measures, [
    { target: 1000000, metric: "écoutes", period: "6 mois" },
  ]);
  const more = measureAnswer(
    question,
    { ...draft, adding: true, metric: "vues", target: "200000" },
    "1 mois",
  );
  assert.equal(more.answer.measures.length, 2);
});

test("the pencil line: an amount in figures, never a guess", () => {
  const money = q("money", { kind: "money" });
  const draft = {
    sub: 0,
    picks: [],
    metric: "",
    target: "",
    period: "",
    adding: false,
    deadlineKind: null,
    deadlineLabel: null,
  };
  assert.equal(
    pencilAct(money, draft, "answer", "trente mille", talkWords).error,
    talkWords.errors.amount,
  );
  assert.deepEqual(
    pencilAct(money, draft, "answer", "30 000", talkWords).act.answer,
    { kind: "money", cents: 3000000 },
  );
  assert.equal(
    pencilAct(money, draft, "answer", "  ", talkWords).error,
    talkWords.errors.empty,
  );
});

// Cases read from the local database (screen pass of 14/12/2026).
import { fieldHistory, isTalkPass } from "../lib/brief-talk/history.ts";

test("« Test »: an old rejection (28/10) is no « Je passe », and nothing is said above « C'est bien ça ? »", () => {
  const legacy = {
    status: "rejected",
    value: "",
    created_at: "2026-10-28T21:07:58+00:00",
  };
  assert.equal(isTalkPass(legacy, "dismissed"), false);
  const s = talkState([
    q("target_date", said("Ven. 26/02/2027")),
    q("budget_envelope", said("18 000 € HT")),
    q("objective", { passed: isTalkPass(legacy, "dismissed") }),
    q("creative_direction", { ...heard("Nadia Benali") }),
  ]);
  assert.equal(s.phase, "recap");
  assert.deepEqual(
    s.thread.map((e) => e.kind),
    ["intro"],
  );
});

test("« Ciel bas »: an empty rejection of the Cadrage is no pass; the thread keeps the list's order", () => {
  // field_values of « Ciel bas »: objective rejected "" (14:40), then the
  // conversation's « Passer » ({ dismissed: true }) on four questions.
  const empty = {
    status: "rejected",
    value: "",
    created_at: "2026-12-14T14:40:49+00:00",
  };
  const dismissed = {
    status: "rejected",
    value: { dismissed: true },
    created_at: "2026-12-14T14:45:02+00:00",
  };
  assert.equal(isTalkPass(empty, "dismissed"), false);
  assert.equal(isTalkPass(dismissed, "dismissed"), true);
  const pass = isTalkPass(dismissed, "dismissed");
  const s = talkState([
    q("target_date", { ...said("Dim. 28/02/2027"), fromPo: true }),
    q("budget_envelope", { ...said("8 500 € HT"), fromPo: true }),
    q("objective", { passed: isTalkPass(empty, "dismissed") }),
    q("success_criteria", { passed: pass }),
    q("main_priority", { passed: pass }),
    q("needs", { passed: pass }),
    q("creative_direction", { passed: pass }),
    q("deadlines", {
      required: false,
      missing: false,
      value: { kind: "none" },
      text: "Rien",
    }),
  ]);
  assert.equal(s.current.key, "objective");
  assert.equal(s.repose, false);
  const answers = s.thread.filter((e) => e.kind === "answer").map((e) => e.key);
  assert.deepEqual(answers, [
    "success_criteria",
    "main_priority",
    "needs",
    "creative_direction",
    "deadlines",
  ]);
  assert.ok(!answers.includes("objective"));
});

test("a value written after « Passer » wins: no « Je passe »", () => {
  const rows = [
    {
      field_key: "success_criteria",
      value: { dismissed: true },
      status: "rejected",
      source_type: "manual",
      created_at: "2026-12-14T14:32:27+00:00",
    },
    {
      field_key: "success_criteria",
      value: { measures: [] },
      status: "confirmed",
      source_type: "manual",
      created_at: "2026-12-14T14:36:53+00:00",
    },
  ];
  assert.equal(
    fieldHistory(rows, "success_criteria", false, "dismissed").passed,
    false,
  );
});

test("a required question passed and asked again appears once, at its place", () => {
  const s = talkState([
    q("money", { passed: true }),
    q("win", said("1 000 000 écoutes")),
    q("first", said("Tenir la date")),
  ]);
  assert.equal(
    s.thread.filter((e) => e.kind === "answer" && e.key === "money").length,
    1,
  );
  assert.equal(s.thread[1].key, "money");
  assert.equal(s.repose, true);
  assert.equal(s.thread.at(-1).count, 1);
});

test("« Il me manque n réponses » follows what is left, and goes once all is answered", () => {
  const open = talkState([
    q("goal", heard("Faire connaître")),
    q("money"),
    q("win"),
  ]);
  assert.equal(open.thread[0].count, 2);
  const half = talkState([
    q("goal", { ...heard("Faire connaître"), proposed: false }),
    q("money", said("30 000 €")),
    q("win"),
  ]);
  assert.equal(half.thread[0].count, 1);
  const done = talkState([
    q("goal", { ...heard("Faire connaître"), proposed: false }),
    q("money", said("30 000 €")),
    q("win", said("1 000 000")),
  ]);
  assert.equal(done.thread[0].count, 0);
});

import { historyAhead } from "../lib/brief-talk/history.ts";

test("« Aube »: PO's reading of the context, written in the same gesture, is in the recap before « Oui, c'est ça »", () => {
  // field_values of « Aube », brief: the start's empty marker (15:04:29),
  // then PO's proposal from the initial context (15:04:35).
  const rows = [
    {
      id: "a",
      field_key: "objective",
      value: "",
      status: "rejected",
      source_type: "manual",
      created_at: "2026-12-14T15:04:29+00:00",
    },
    {
      id: "b",
      field_key: "objective",
      value: "Lancer un single de Mona Lys avant la fin de l'hiver.",
      status: "proposed",
      source_type: "import",
      created_at: "2026-12-14T15:04:35+00:00",
    },
  ];
  // The kept view still read the marker as current: the page reads again.
  assert.equal(
    historyAhead(rows, [{ field_key: "objective", id: "a" }], ["objective"]),
    true,
  );
  assert.equal(
    historyAhead(rows, [{ field_key: "objective", id: "b" }], ["objective"]),
    false,
  );
  const h = fieldHistory(rows, "objective", true, "dismissed");
  assert.equal(h.fromPo, true);
  assert.equal(h.passed, false);
  const s = talkState([
    q("target_date", heard("Lun. 04/01/2027")),
    q("budget_envelope", heard("10 000 € HT")),
    q("objective", {
      ...heard("Lancer un single de Mona Lys avant la fin de l'hiver."),
      fromPo: h.fromPo,
    }),
    q("success_criteria"),
    q("creative_direction", heard("Nadia Benali")),
  ]);
  assert.equal(s.phase, "recap");
  assert.ok(s.thread[0].items.some((i) => i.key === "objective"));
  assert.equal(s.thread[0].count, 1);
});
