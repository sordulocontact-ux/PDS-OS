// An action is never born late (lib/marketing/actions/born.ts). Node runs
// the TypeScript file as is:
//   pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  bornDays,
  bornLate,
  todayOffset,
} from "../lib/marketing/actions/born.ts";

const release = "2027-01-09";
const today = "2026-12-30";

test("today's J-n from the release, none without a release day", () => {
  assert.equal(todayOffset(release, today), -10);
  assert.equal(todayOffset(null, today), null);
});

test("a computed day before today is brought to today", () => {
  assert.deepEqual(bornDays({ offset: -21, end: null }, release, today), {
    offset: -10,
    end: null,
  });
});

test("a period never ends before its start", () => {
  assert.deepEqual(bornDays({ offset: -30, end: -20 }, release, today), {
    offset: -10,
    end: -10,
  });
  assert.deepEqual(bornDays({ offset: -12, end: -3 }, release, today), {
    offset: -10,
    end: -3,
  });
});

test("today, later, undated or without a release day: untouched", () => {
  for (const days of [
    { offset: -10, end: null },
    { offset: 3, end: 8 },
    { offset: null, end: null },
  ]) {
    assert.deepEqual(bornDays(days, release, today), days);
    assert.equal(bornLate(days.offset, release, today), false);
  }
  assert.equal(bornLate(-300, null, today), false);
});
