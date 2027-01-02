import assert from "node:assert/strict";
import { test } from "node:test";

import {
  counted,
  groupByDay,
  lateDays,
  planningLines,
} from "../lib/project-plan/milestones.ts";

const who = (name, done, day) => ({ name, done, state: null, day });
const base = { line: "deals", kind: "accords", name: "Accords" };

test("a milestone counts its people, none without a day or anyone", () => {
  const m = counted(base, "2027-01-15", [who("A", true), who("B", false)]);
  assert.deepEqual(m.count, { done: 1, total: 2 });
  assert.equal(m.finished, false);
  assert.equal(counted(base, null, [who("A", true)]), null);
  assert.equal(counted(base, "2027-01-15", []), null);
});

test("rows group by their own day, undated ones left out", () => {
  const out = groupByDay(base, [
    who("A", true, "2027-02-01"),
    who("B", false, "2027-01-10"),
    who("C", true, "2027-02-01"),
    who("D", true, null),
  ]);
  assert.deepEqual(
    out.map((m) => [m.day, m.count.total, m.finished]),
    [
      ["2027-01-10", 1, false],
      ["2027-02-01", 2, true],
    ],
  );
});

test("late: a passed deadline known not done, in whole days", () => {
  const m = { timing: "deadline", day: "2027-01-01", finished: false };
  assert.equal(lateDays(m, "2027-01-04"), 3);
  assert.equal(lateDays(m, "2027-01-01"), 0);
  assert.equal(lateDays({ ...m, finished: true }, "2027-01-04"), 0);
  assert.equal(lateDays({ ...m, finished: null }, "2027-01-04"), 0);
  assert.equal(lateDays({ ...m, timing: "launch" }, "2027-01-04"), 0);
});

test("empty lines are not shown, the others in order with their late", () => {
  const out = planningLines(
    [
      { line: "sacem", timing: "deadline", day: "2027-01-01", finished: false },
      { line: "deals", timing: "launch", day: "2027-03-01", finished: null },
    ],
    "2027-01-04",
  );
  assert.deepEqual(out, [
    { line: "deals", late: 0 },
    { line: "sacem", late: 1 },
  ]);
});
