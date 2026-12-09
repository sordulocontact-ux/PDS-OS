import assert from "node:assert/strict";
import { test } from "node:test";

import { NoObjectGeneratedError } from "ai";
import { callReportSchema } from "../lib/ai/schemas/call-report.ts";
import { repairedOutput } from "../lib/ai/output-repair.ts";

function failedCallReport(text) {
  return new NoObjectGeneratedError({ text: JSON.stringify(text) });
}

test("repairs omitted brief and strategy objects when their children allow empty values", () => {
  const report = repairedOutput(
    failedCallReport({
      summary: "Résumé du call.",
      decided: [],
      open: [],
      nextActions: [],
    }),
    callReportSchema,
  );

  assert.deepEqual(report?.brief, {
    objective: null,
    timing: null,
    needs: [],
    frame: [],
    team: [],
  });
  assert.deepEqual(report?.strategy, {
    positioning: null,
    audiences: null,
    narrative: null,
    levers: [],
    deliverables: [],
    milestones: [],
    kpis: [],
  });
});

test("does not repair a missing required summary", () => {
  const report = repairedOutput(
    failedCallReport({
      decided: [],
      open: [],
      nextActions: [],
    }),
    callReportSchema,
  );

  assert.equal(report, undefined);
});
