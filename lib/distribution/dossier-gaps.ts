// What still stops the sending of the delivery file, element by element,
// said in red in its own place once a sending was tried (audit du
// 04/12/2026, lot 7: the Préparation and the parameters folded into the
// Dossier). Pure; the database refuses with the same rules
// (confirm_distribution_params, submit_distribution_version), and its
// refusal is said too when a cause is not an element of the document (the
// refusal's cause unchanged, an anomaly).

import type { RecordedCheck } from "@/lib/distribution/checks";
import { missingParams, type ParamsData } from "@/lib/distribution/params-view";
import type { ReadinessItem } from "@/lib/distribution/readiness";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney;

// The checks in the order of the document's sections.
const CHECK_ORDER = [
  "identity",
  "audio",
  "identifiers",
  "visual",
  "rights",
  "calendar",
];

export function dossierGaps(input: {
  blockers: ReadinessItem[];
  checks: Pick<RecordedCheck, "key" | "result">[];
  params: ParamsData;
  // A derogation of the direction lets the checks not recorded through.
  checksWaived: boolean;
}): Record<string, string> {
  const out: Record<string, string> = {};
  for (const b of input.blockers)
    out[`blocker:${b.key}`] = t.doc.blockerMissing(b.detail);
  const params = missingParams(input.params);
  for (const key of CHECK_ORDER) {
    if (key === "calendar")
      for (const p of params)
        out[`param:${p}`] =
          (p === "preorder" || p === "prelisten") && input.params.params[p]
            ? t.params.errors.date
            : t.params.required[p as keyof typeof t.params.required];
    const check = input.checks.find((c) => c.key === key);
    if (!check) continue;
    if (check.result === "non_compliant") out[`check:${key}`] = t.doc.checkKo;
    else if (check.result === "unchecked" && !input.checksWaived)
      out[`check:${key}`] = t.doc.checkMissing;
  }
  return out;
}
