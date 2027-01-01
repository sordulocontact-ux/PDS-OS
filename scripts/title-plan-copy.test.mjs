// « Reprendre d'un autre titre » (lib/projects/title-plan/copy.ts): what is
// taken, what never is, and what the receiving plan keeps.
//   pnpm test
import assert from "node:assert/strict";
import { register } from "node:module";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

// The app's `@/` alias and its imports without extension.
const root = pathToFileURL(`${process.cwd()}/`).href;
register(
  "data:text/javascript," +
    encodeURIComponent(`
export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/"))
    return next(${JSON.stringify(root)} + specifier.slice(2) + ".ts", context);
  return next(specifier, context);
}`),
);

const { copyPatch, copySources, partContent } =
  await import("../lib/projects/title-plan/copy.ts");

const A = "d:11111111-1111-4111-8111-111111111111";
const B = "a:22222222-2222-4222-8222-222222222222";
const OWN = "d:33333333-3333-4333-8333-333333333333";
const logo = { source: "upload", path: "org/p/logo.png", name: "logo.png" };
const source = {
  platforms: ["Spotify", "Deezer"],
  placements: [
    { id: "p1", label: "Ilebon", visual: "upload:org/p/logo.png" },
    { id: "p2", label: "Radio", visual: "master_file:other" },
  ],
  phases: [{ id: "f1", name: "Activation", text: "Teaser" }],
  objective: "À lui",
  listeningUrl: "https://lnk.to/a",
  actions: {
    [A]: { include: false, text: "", visuals: [] },
    [B]: { include: true, text: "", visuals: [] },
    [OWN]: { include: true, text: "La sienne", visuals: [] },
  },
  actionDates: {
    [B]: { channel: "tiktok", account: "@pds", validated: true, visual: null },
  },
  visuals: [logo],
};
let n = 0;
const copy = (parts, target = {}, shown = new Set()) =>
  copyPatch({
    source,
    target,
    parts,
    actionKeys: [A, B],
    shown,
    newId: () => `n${++n}`,
  });

test("only the chosen parts, never the title's own", () => {
  const patch = copy(["platforms", "phases"]);
  assert.deepEqual(Object.keys(patch).sort(), ["phases", "platforms"]);
  assert.deepEqual(patch.platforms, ["Spotify", "Deezer"]);
  assert.equal(patch.phases[0].name, "Activation");
  assert.notEqual(patch.phases[0].id, "f1");
});

test("a dropped image comes along, the other title's cover does not", () => {
  const patch = copy(["placements"]);
  assert.equal(patch.placements[0].visual, "upload:org/p/logo.png");
  assert.equal(patch.placements[1].visual, null);
  assert.deepEqual(patch.visuals, [logo]);
  // Already there: nothing added twice.
  assert.equal(copy(["placements"], { visuals: [logo] }).visuals, undefined);
});

test("actions: shared ones only, what is set there, never validated", () => {
  const kept = { include: true, text: "À moi", visuals: [] };
  const patch = copy(["actions"], { actions: { [OWN]: kept } });
  assert.deepEqual(patch.actions[OWN], kept);
  assert.equal(patch.actions[A].include, false);
  assert.equal(patch.actionDates[B].channel, "tiktok");
  assert.equal(patch.actionDates[B].validated, false);
});

test("a title with nothing to take is not offered", () => {
  const empty = { titleId: "x", label: "X", config: { objective: "a" } };
  const full = { titleId: "y", label: "Y", config: source };
  assert.deepEqual(
    copySources([empty, full], [A]).map((s) => s.titleId),
    ["y"],
  );
  assert.deepEqual(partContent(source, "actions", [A, B]), [A, B]);
});
