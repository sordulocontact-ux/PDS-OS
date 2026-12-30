// A publisher's part in a split follows the creators it represents (réunion
// du 21/12/2026) until a person types another one.
//   pnpm test
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

// draft.ts imports the app's `@/` modules without extension (the bundler
// resolves them); here, map them to their `.ts` files.
register(
  "data:text/javascript," +
    encodeURIComponent(`
export async function resolve(specifier, context, next) {
  const root = ${JSON.stringify(new URL("../", import.meta.url).href)};
  if (specifier.startsWith("@/")) {
    const path = new URL(specifier.slice(2), root).href;
    try { return await next(path + ".ts", context); }
    catch { return next(path + "/index.ts", context); }
  }
  if (/^\\.\\.?\\//.test(specifier) && !/\\.[a-z]+$/.test(specifier))
    return next(specifier + ".ts", context);
  return next(specifier, context);
}`),
);

const { publisherShareOf } =
  await import("../lib/legal/splits/publisher-share.ts");

const creator = (key, share, extra = {}) => ({
  key,
  share,
  mode: "house",
  coedition: false,
  ...extra,
});
const house = { key: "house", represents: [0, 1] };
const part = (creators, typed = {}, publisher = house) =>
  publisherShareOf({ creators, publisherShares: typed }, publisher);

test("one creator: their publisher has as much", () => {
  assert.equal(
    part([creator(0, "25")], {}, { key: "house", represents: [0] }),
    "25",
  );
});

test("two creators of one publisher: the sum, exact", () => {
  assert.equal(part([creator(0, "16,6667"), creator(1, "8,3333")]), "25");
  assert.equal(part([creator(0, "12,5"), creator(1, "0,1")]), "12,6");
});

test("a typed part wins and does not move; emptied, computed again", () => {
  assert.equal(part([creator(0, "30")], { house: "10" }), "10");
  assert.equal(part([creator(0, "40")], { house: "10" }), "10");
  assert.equal(part([creator(0, "40")], { house: "" }), "40");
});

test("coedition: nothing is computed for either publisher", () => {
  const both = creator(0, "25", { mode: "other", coedition: true });
  const alone = creator(1, "25");
  assert.equal(part([both, alone]), "");
  assert.equal(part([both], {}, { key: "contact:x", represents: [0] }), "");
  assert.equal(part([both], { house: "12,5" }), "12,5");
});

test("a part missing: nothing until all are there", () => {
  assert.equal(part([creator(0, "25"), creator(1, "")]), "");
});

const loaded = await import("../lib/legal/splits/draft.ts");

const line = (over) => ({
  id: "id",
  contactId: "c",
  creditId: null,
  represents: null,
  house: false,
  origin: null,
  confirmation: { state: "none", at: null, comment: null },
  ...over,
});
const split = (creatorUnits, publisher) => [
  line({ name: "Mona", role: "author_composer", units: creatorUnits }),
  line({
    name: "PDS Éditions",
    role: "publisher",
    house: true,
    contactId: null,
    represents: [1],
    units: 250_000,
    ...publisher,
  }),
];
const reload = (lines, share) => {
  const draft = loaded.draftOf(lines, () => null);
  draft.creators[0].share = share;
  return publisherShareOf(draft, loaded.publishersOf(draft.creators)[0]);
};

test("reloading a draft", () => {
  // Saved equal to the computed part: still follows.
  assert.equal(reload(split(250_000), "30"), "30");
  // Saved different: kept as typed.
  assert.equal(reload(split(500_000), "30"), "25");
  // From the deal: kept, even when equal.
  assert.equal(reload(split(250_000, { origin: "deal" }), "30"), "25");
  // A deal that says no part for the publisher: computed.
  assert.equal(
    reload(split(250_000, { origin: "deal", units: 0 }), "30"),
    "30",
  );
});
