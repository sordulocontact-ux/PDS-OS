import assert from "node:assert/strict";
import { test } from "node:test";

import { titleNameOf } from "../lib/legal/contracts/title-name.ts";

const title = (name, artistId, masterId = "m1") => ({
  id: "t-" + artistId,
  masterId,
  label: name ?? "Titre d'Elio (à nommer)",
  name,
  guests: [{ artistId, contactId: null }],
});
const elio = { contactId: "c", artistId: "elio", masterIds: [] };

test("{{titre.nom}} is the guest's own title", () => {
  const titles = [title("UXA Elio Mic", "elio"), title("Autre", "aya", "m2")];
  assert.equal(titleNameOf(titles, elio).name, "UXA Elio Mic");
});

test("a title still to name is missing and points to itself", () => {
  const found = titleNameOf([title(null, "elio")], elio);
  assert.equal(found.name, null);
  assert.equal(found.unnamed?.id, "t-elio");
});
