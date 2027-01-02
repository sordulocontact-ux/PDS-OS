// The codes pasted in « ISRC et ISWC » of a collective's titles.
import assert from "node:assert/strict";
import { test } from "node:test";

import { splitCodeList } from "../lib/catalog/master/code-list.ts";

test("one code a line, blank lines left out", () => {
  assert.deepEqual(
    splitCodeList("FR-Z03-26-00001\r\n\r\n FR Z03 26 00002 \n"),
    ["FR-Z03-26-00001", "FR Z03 26 00002"],
  );
});

test("a row of a spreadsheet, commas, semicolons", () => {
  assert.deepEqual(splitCodeList("A1\tB2;C3, D4"), ["A1", "B2", "C3", "D4"]);
});

test("a single code stays one, its dots and dashes with it", () => {
  assert.deepEqual(splitCodeList("T-034.524.680-1"), ["T-034.524.680-1"]);
});
