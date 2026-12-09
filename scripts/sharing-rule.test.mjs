// The SACEM bulletin's rubrique D (lib/legal/formalities/sharing-rule.ts):
// the notice of the bulletin 725 (02/2026) says the DEP go a third to each
// category (authors, composers, publishers) and that ticking D only makes
// the split INSIDE each category follow the Phono shares, « sans déroger au
// partage des DEP et DR établi entre les différentes catégories ». So with
// one person per category, « comme les parts Phono » still gives a third
// each: the preview does not lie (finitions du Juridique, 07/12/2026).
//   pnpm test
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";

// sharing-rule.ts imports `../splits/units` without its extension (the
// app's bundler resolves it); here, add `.ts` to such relative imports.
register(
  "data:text/javascript," +
    encodeURIComponent(`
export async function resolve(specifier, context, next) {
  if (/^\\.\\.?\\//.test(specifier) && !/\\.[a-z]+$/.test(specifier))
    return next(specifier + ".ts", context);
  return next(specifier, context);
}`),
);

const { sharingPreview } =
  await import("../lib/legal/formalities/sharing-rule.ts");

const pct = (units) => units / 10_000;

// Mona Lys author and composer (Phono 25 % each), Éditions Rivage publisher
// (Phono 50 %): the dossier of « Lumière froide ».
const lumiere = (followPhono) =>
  sharingPreview({
    creators: [
      { name: "Mona Lys", quality: "author", phono: "25" },
      { name: "Mona Lys", quality: "composer", phono: "25" },
    ],
    publishers: [{ name: "Éditions Rivage", phono: "50" }],
    followPhono,
    ruleId: "SACEM_725_V1",
  });

test("one person per category: a third of the DEP each, whatever D", () => {
  for (const follow of [true, false]) {
    const { lines, alerts } = lumiere(follow);
    assert.deepEqual(alerts, []);
    assert.deepEqual(
      lines.map((l) => l.dep),
      [333_334, 333_333, 333_333],
    );
    // DR of an edited work: a quarter, a quarter, half to the publisher.
    assert.deepEqual(
      lines.map((l) => pct(l.dr)),
      [25, 25, 50],
    );
  }
});

test("D ticked: inside a category, the DEP follow the Phono shares", () => {
  const preview = (followPhono) =>
    sharingPreview({
      creators: [
        { name: "Aya", quality: "author", phono: "30" },
        { name: "Joss", quality: "author", phono: "10" },
        { name: "Aya", quality: "composer", phono: "40" },
      ],
      publishers: [{ name: "PDS Éditions", phono: "20" }],
      followPhono,
      ruleId: "SACEM_725_V1",
    });
  const follow = preview(true).lines.map((l) => l.dep);
  const equal = preview(false).lines.map((l) => l.dep);
  // The authors' third, 3 to 1 with D ticked, halves without.
  assert.deepEqual(follow.slice(0, 2), [250_001, 83_333]);
  assert.deepEqual(equal.slice(0, 2), [166_667, 166_667]);
  // Between categories, never changed by D.
  assert.equal(follow[0] + follow[1], equal[0] + equal[1]);
  assert.equal(follow[2], equal[2]);
  assert.equal(follow[3], equal[3]);
  for (const lines of [follow, equal])
    assert.equal(
      lines.reduce((s, u) => s + u, 0),
      1_000_000,
    );
});

test("a Phono total that is not 100 % is said, never hidden", () => {
  const { alerts } = sharingPreview({
    creators: [{ name: "Aya", quality: "author", phono: "40" }],
    publishers: [],
    followPhono: true,
    ruleId: "SACEM_725_V1",
  });
  assert.ok(alerts.some((a) => a.kind === "phono_total"));
});
