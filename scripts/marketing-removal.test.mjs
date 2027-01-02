// « Retirer du plan » (lib/marketing/actions/removal.ts): the row an action
// is written in, and what its « Annuler » must give back.
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  actionLine,
  contentScope,
  leverResurfaces,
} from "../lib/marketing/actions/removal.ts";

test("one row to remove, else none", () => {
  assert.deepEqual(
    actionLine({ strategyDeliverableId: "d", leverIds: ["l"] }),
    { kind: "deliverable", id: "d" },
  );
  assert.deepEqual(
    actionLine({ strategyDeliverableId: null, leverIds: ["l"] }),
    { kind: "lever", id: "l" },
  );
  assert.equal(
    actionLine({ strategyDeliverableId: null, leverIds: ["a", "b"] }),
    null,
  );
  assert.equal(actionLine({ strategyDeliverableId: null, leverIds: [] }), null);
});

test("a lever left alone would take the content's place", () => {
  assert.equal(leverResurfaces({ state: "selected" }, 1), true);
  assert.equal(leverResurfaces({ state: "selected" }, 2), false);
  assert.equal(leverResurfaces({ state: "rejected" }, 1), false);
  assert.equal(leverResurfaces(null, 0), false);
});

test("one title is born with the row, the rest is set afterwards", () => {
  assert.deepEqual(contentScope([]), { titleId: null, scope: null });
  assert.deepEqual(contentScope([{ scope: "titles", title_id: "t" }]), {
    titleId: "t",
    scope: null,
  });
  assert.deepEqual(
    contentScope([
      { scope: "titles", title_id: "a" },
      { scope: "titles", title_id: "b" },
    ]),
    { titleId: null, scope: { kind: "titles", titleIds: ["a", "b"] } },
  );
  assert.deepEqual(contentScope([{ scope: "none", title_id: null }]), {
    titleId: null,
    scope: { kind: "none", titleIds: [] },
  });
});
