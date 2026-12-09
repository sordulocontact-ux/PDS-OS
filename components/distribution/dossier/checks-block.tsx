"use client";

import { FormMessage } from "@/components/auth/form-message";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { CheckKey, CheckResult } from "@/lib/distribution/checks";
import { recordDistributionCheck } from "@/lib/distribution/validation-actions";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.checks;
const c = fr.distribution.checks;

export type CheckLine = {
  key: CheckKey;
  result: CheckResult;
  note: string | null;
  // « Contrôlé par Lina Haddad le 23/11, 10:25 ».
  by: string | null;
  computed: { status: "coherent" | "gap" | "human"; text: string };
};

/** The checks « Marquer conformes » may record: not recorded yet, read as
 * coherent by PDS OS, never « Droits et territoires ». */
export const coherentChecks = (checks: CheckLine[]) =>
  checks.filter(
    (k) =>
      k.result === "unchecked" &&
      k.computed.status === "coherent" &&
      k.key !== "rights",
  );

/**
 * « Marquer conformes les n contrôles cohérents » (decided by Sacha on
 * 05/12/2026, the audit's § 3.6): one gesture of a person, recorded at her
 * name for each check (record_distribution_check, who and when), and only
 * for the checks PDS OS reads as coherent and nobody recorded yet — never
 * a gap, never « Droits et territoires », which PDS OS never reads as
 * coherent and a person always opens. The button says which.
 */
export function MarkCoherent({
  projectId,
  checks,
}: {
  projectId: string;
  checks: CheckLine[];
}) {
  const releaseId = useDistributionRelease();
  const coherent = coherentChecks(checks);
  const { pending, error, run } = useWriteSubmit(
    undefined,
    t.markedCoherent(coherent.length),
  );
  if (coherent.length < 2) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <Button
        variant="outline"
        // A long name wraps on a phone, never wider than the page.
        className="h-auto max-w-full self-start py-2 text-left whitespace-normal"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() =>
          run(async () => {
            for (const k of coherent) {
              const result = await recordDistributionCheck({
                projectId,
                releaseId,
                key: k.key,
                result: "compliant",
                note: "",
              });
              if (!result.ok) return result;
            }
            return { ok: true };
          })
        }
      >
        {t.markCoherent(
          coherent.length,
          coherent.map((k) => c.items[k.key].label),
        )}
      </Button>
      <FormMessage kind="error">{error}</FormMessage>
    </div>
  );
}
