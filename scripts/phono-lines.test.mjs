// The Phono share typed line by line on the SACEM bulletin
// (lib/legal/formalities/phono-lines.ts): what is typed is what reads back,
// to the ten-thousandth, and the stored shares always make each category.
//   pnpm test
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

// The app's « @/ » alias and extensionless imports, for node.
register(
  "data:text/javascript," +
    encodeURIComponent(`
const root = ${JSON.stringify(new URL("../", import.meta.url).href)};
export async function resolve(specifier, context, next) {
  const bare = !/\\.[a-z]+$/.test(specifier);
  if (specifier.startsWith("@/"))
    return next(new URL(specifier.slice(2) + (bare ? ".ts" : ""), root).href, context);
  if (/^\\.\\.?\\//.test(specifier) && bare) return next(specifier + ".ts", context);
  return next(specifier, context);
}`),
);

const {
  canEqualize,
  equalLines,
  isUsual,
  lineUnits,
  linesTotal,
  usualLines,
  withLine,
  withPeople,
} = await import("../lib/legal/formalities/phono-lines.ts");
const { categoryTotal, membersOf } =
  await import("../lib/legal/formalities/participants.ts");

const who = (roles, shares) => ({
  last_name: "N",
  first_name: "",
  pseudonym: "",
  ipi: "",
  roles,
  shares,
  signs: true,
});
const house = (share) => ({ name: "É", ipi: "", share });
const pct = (units) => units / 10_000;

const two = {
  creators: [
    who(["author"], { author: "50" }),
    who(["author", "composer"], { author: "50", composer: "100" }),
  ],
  publishers: [house("100")],
  split: {},
};
const A = { creator: 0, role: "author" };
const B = { creator: 1, role: "author" };
const C = { creator: 1, role: "composer" };
const P = { publisher: 0 };
const read = (s) => [A, B, C, P].map((ref) => pct(lineUnits(s, ref)));

test("the usual parts read line by line", () => {
  assert.deepEqual(read(two), [12.5, 12.5, 25, 50]);
  assert.ok(isUsual(two));
});

test("a line typed leaves the others as they read", () => {
  const s = withLine(two, A, 200_000);
  assert.deepEqual(read(s), [20, 12.5, 25, 50]);
  assert.equal(pct(linesTotal(s)), 107.5);
  assert.ok(!isUsual(s));
  const whole = withLine(s, P, 425_000);
  assert.equal(pct(linesTotal(whole)), 100);
});

test("back on the usual parts, no contract's parts are kept", () => {
  const s = withLine(withLine(two, A, 100_000), B, 150_000);
  assert.deepEqual(read(s), [10, 15, 25, 50]);
  assert.equal(s.split.custom, null);
});

test("what is typed with two decimals always reads back", () => {
  let s = two;
  for (let i = 0; i < 400; i++) {
    const ref = [A, B, C, P][i % 4];
    const typed = (((i * 7919) % 4999) + 1) * 100;
    const before = [A, B, C, P]
      .filter((r) => r !== ref)
      .map((r) => lineUnits(s, r));
    s = withLine(s, ref, typed);
    assert.equal(lineUnits(s, ref), typed);
    assert.deepEqual(
      [A, B, C, P].filter((r) => r !== ref).map((r) => lineUnits(s, r)),
      before,
    );
    const members = membersOf(s.creators, s.publishers);
    for (const c of ["author", "composer", "publisher"])
      assert.equal(categoryTotal(members[c]), 1_000_000);
  }
});

test("the usual rule keeps each category's own sharing", () => {
  const s = usualLines(withLine(two, A, 375_000));
  assert.deepEqual(read(s), [18.75, 6.25, 25, 50]);
  assert.ok(isUsual(s));
});

test("a category short of 100 % is made whole", () => {
  const short = {
    ...two,
    creators: [who(["author"], { author: "30" }), two.creators[1]],
  };
  assert.ok(!isUsual(short));
  assert.ok(isUsual(usualLines(short)));
  assert.equal(pct(linesTotal(usualLines(short))), 100);
});

test("equal shares stay inside each category", () => {
  const s = withLine(withLine(two, A, 50_000), B, 200_000);
  assert.ok(canEqualize(s));
  assert.deepEqual(read(equalLines(s)), [12.5, 12.5, 25, 50]);
  assert.ok(!canEqualize(two));
});

test("a category left empty drops the contract's parts", () => {
  const custom = withLine(two, P, 400_000);
  assert.ok(custom.split.custom);
  const same = withPeople(custom, {
    creators: custom.creators.slice(1),
    publishers: custom.publishers,
  });
  assert.ok(same.split.custom);
  const fewer = withPeople(custom, {
    creators: custom.creators,
    publishers: [],
  });
  assert.equal(fewer.split.custom, null);
});
