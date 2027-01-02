// A collective's single row and the titles of its actions
// (lib/marketing/actions/title-of.ts). Node runs the TypeScript file as is:
//   pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildReleases,
  defaultOffset,
  groupLevers,
  keepsStoredRelease,
  placeRelease,
  titleIdOf,
} from "../lib/marketing/actions/title-of.ts";

const single = (id, titleId, date = "2027-02-14") => ({
  id,
  titleId,
  name: id,
  date,
});
const singles = [single("r1", "t1"), single("r2", "t2"), single("r3", "t3")];
const titles = ["t1", "t2", "t3"].map((id, i) => ({
  id,
  name: id,
  artist: null,
  position: i + 1,
  abandoned: false,
}));
const build = (releases, collective) =>
  buildReleases({
    releases,
    projectTitle: "PDS Mic 4",
    dueDate: "2027-03-01",
    collective,
    titles: collective ? titles : [],
  });

test("a collective shows one row, named after the project", () => {
  const r = build(singles, true);
  assert.deepEqual(r.list, [
    { id: null, name: "PDS Mic 4", date: "2027-02-14", titleId: null },
  ]);
  assert.equal(r.all.length, 3);
  assert.equal(r.defaultId, "r1");
});

test("a collective with a compilation counts from it", () => {
  const r = build([...singles, single("own", null, "2027-02-20")], true);
  assert.equal(r.list.length, 1);
  assert.equal(r.main.id, "own");
  assert.equal(r.main.date, "2027-02-20");
  assert.equal(r.defaultId, "own");
  assert.equal(titleIdOf(r, undefined, "own"), null);
  assert.equal(titleIdOf(r, undefined, "r1"), "t1");
});

test("a simple project is unchanged", () => {
  const releases = [single("own", null)];
  const r = build(releases, false);
  assert.deepEqual(r.list, releases);
  assert.equal(r.main.id, "own");
  assert.equal(titleIdOf(r, "t1", "own"), null);
  assert.deepEqual(placeRelease(r, "own", null), {
    id: "own",
    name: "own",
    date: "2027-02-14",
  });
  assert.equal(build([], false).main.date, "2027-03-01");
});

test("the former default release is the whole project, another its title", () => {
  const r = build(singles, true);
  assert.equal(titleIdOf(r, undefined, "r1"), null);
  assert.equal(titleIdOf(r, undefined, null), null);
  assert.equal(titleIdOf(r, undefined, "r3"), "t3");
  // Written on the action: it wins over the release.
  assert.equal(titleIdOf(r, "t2", "r1"), "t2");
  assert.equal(titleIdOf(r, null, "r3"), null);
});

test("every action is shown under the main release, dated by its own", () => {
  const r = build([single("r1", "t1"), single("r2", "t2", "2027-02-21")], true);
  assert.deepEqual(placeRelease(r, "r2", "t2"), {
    id: null,
    name: "PDS Mic 4",
    date: "2027-02-21",
  });
  assert.equal(placeRelease(r, null, "t2").date, "2027-02-21");
  assert.equal(keepsStoredRelease(r, null), true);
  assert.equal(keepsStoredRelease(r, "r2"), false);
  assert.equal(keepsStoredRelease(build(singles, false), "r1"), false);
});

test("two campaigns of different titles stay two actions", () => {
  const press = (id, titleId) => ({ id, titleId, label: "Presse" });
  const groups = groupLevers(
    [press("a", null), press("b", "t3"), press("c", "t2"), press("d", "t3")],
    (x, y) => x.label === y.label,
    (l) => l.titleId,
  );
  assert.deepEqual(
    groups.map((g) => g.map((l) => l.id)),
    [["a"], ["b", "d"], ["c"]],
  );
});

test("a pushed title starts after the release", () => {
  assert.equal(defaultOffset("clip", true), 21);
  assert.equal(defaultOffset("press", true), 14);
  assert.equal(defaultOffset("visual", false), -10);
  assert.equal(defaultOffset("event", false), 14);
});
