// The date of a deadline read in a sentence of a call (lib/assistant/said-date.ts,
// findSaidWhen). Node runs the TypeScript file as is (type stripping):
//   pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { findSaidWhen } from "../lib/assistant/said-date.ts";

// The day the call took place.
const SAID = "2026-12-03";

test("« avant le 8 janvier, au plus tard »: the next 8 January, as a limit", () => {
  assert.deepEqual(
    findSaidWhen(
      "le tournage, il faut qu'il soit fait avant le 8 janvier, au plus tard",
      SAID,
    ),
    { kind: "date", date: "2027-01-08", before: true, estimated: false },
  );
});

test("« le 4 janvier »: a day, not a limit", () => {
  assert.deepEqual(findSaidWhen("on signe le 4 janvier", SAID), {
    kind: "date",
    date: "2027-01-04",
    before: false,
    estimated: false,
  });
});

test("« trois semaines avant sa sortie »: J-21 of each release, no date", () => {
  assert.deepEqual(
    findSaidWhen(
      "On pitche chaque son à Spotify trois semaines avant sa sortie",
      SAID,
    ),
    { kind: "release_offset", days: -21 },
  );
});

test("« fin janvier »: said, but not a day", () => {
  assert.deepEqual(findSaidWhen("le clip doit être prêt fin janvier", SAID), {
    kind: "vague",
    words: "fin janvier",
  });
});

test("« le 12/02 »: the next 12 February", () => {
  assert.deepEqual(findSaidWhen("livraison au distributeur le 12/02", SAID), {
    kind: "date",
    date: "2027-02-12",
    before: false,
    estimated: false,
  });
});

test("a sentence without a date is not a deadline", () => {
  assert.equal(
    findSaidWhen("les sorties se font son par son, puis la compilation", SAID),
    null,
  );
});

test("a year too far to guess stays to confirm", () => {
  assert.deepEqual(findSaidWhen("le mix pour le 20 novembre", SAID), {
    kind: "vague",
    words: "20 novembre",
  });
});

test("a written year is kept, an approximate day is estimated", () => {
  assert.deepEqual(findSaidWhen("vers le 3 mars 2027 normalement", SAID), {
    kind: "date",
    date: "2027-03-03",
    before: false,
    estimated: true,
  });
});
