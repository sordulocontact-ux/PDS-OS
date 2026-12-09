import assert from "node:assert/strict";
import { test } from "node:test";

import {
  dealScheduleOf,
  offsetOf,
  shiftDay,
} from "../lib/projects/deal-schedule.ts";

test("no shoot, no retro-planning", () => {
  assert.equal(
    dealScheduleOf({ shootOn: null, dealsOffset: null, contractsOffset: null }),
    null,
  );
});

test("S-4, S-3 and S-1 by default", () => {
  assert.deepEqual(
    dealScheduleOf({
      shootOn: "2027-02-01",
      dealsOffset: null,
      contractsOffset: null,
    }),
    {
      shootOn: "2027-02-01",
      transmitBy: "2027-01-04",
      dealsDueOn: "2027-01-11",
      contractsDueOn: "2027-01-25",
    },
  );
});

test("the offsets chosen move the accords and the contracts, not the transmission", () => {
  const s = dealScheduleOf({
    shootOn: "2027-03-01",
    dealsOffset: 20,
    contractsOffset: 5,
  });
  assert.equal(s?.transmitBy, "2027-02-01");
  assert.equal(s?.dealsDueOn, "2027-02-09");
  assert.equal(s?.contractsDueOn, "2027-02-24");
});

test("days across a month and a leap year", () => {
  assert.equal(shiftDay("2028-03-01", -1), "2028-02-29");
  assert.equal(shiftDay("2026-12-31", 1), "2027-01-01");
});

test("a date chosen becomes an offset, null when it is the default", () => {
  assert.equal(offsetOf("2027-02-01", "2027-01-11", 21), null);
  assert.equal(offsetOf("2027-02-01", "2027-01-12", 21), 20);
  assert.equal(offsetOf("2027-02-01", null, 7), null);
});
