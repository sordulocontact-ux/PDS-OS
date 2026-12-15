// The cut of a long text into bullets (components/ui/bullet-items.ts).
//   pnpm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { bulletItems } from "../components/ui/bullet-items.ts";

test("semicolons on one line", () => {
  assert.deepEqual(
    bulletItems("clearance de l'extrait ; relations presse ; visuels"),
    ["clearance de l'extrait", "relations presse", "visuels"],
  );
});

test("lines, with or without a marker", () => {
  assert.deepEqual(
    bulletItems("- Un clip\n• Un teaser\n3. Des visuels\n\nUn mix"),
    ["Un clip", "Un teaser", "Des visuels", "Un mix"],
  );
});

test("a text in one piece stays a paragraph", () => {
  assert.equal(bulletItems("Un clip, un teaser et des visuels."), null);
  assert.equal(bulletItems("Un seul élément ;"), null);
  assert.equal(bulletItems("- 5 000 €"), null);
});

test("never cut inside brackets, nor at a comma", () => {
  assert.deepEqual(bulletItems("Presse (radio ; web), TV ; clip"), [
    "Presse (radio ; web), TV",
    "clip",
  ]);
});
