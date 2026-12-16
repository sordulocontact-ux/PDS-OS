"use client";

import { useEffect } from "react";

import { useTermsFlow } from "@/components/deals/terms-flow";
import type { TermGroups } from "@/lib/deals/term-groups";

/**
 * Tells the page's flows (`TermsFlowProvider`) which terms each goes
 * through, as the groups hold them when it starts: the readings to check for
 * the review, the empty terms for the step-by-step definition. Only for
 * whoever writes the deal.
 */
export function useTermsFlowSource(groups: TermGroups, canWrite: boolean) {
  const register = useTermsFlow()?.register;
  useEffect(() => {
    if (!register || !canWrite) return;
    return register((kind) =>
      kind === "review"
        ? {
            keys: groups.check.map((e) => e.term.key),
            proposals: Object.fromEntries(
              groups.check.map((e) => [e.term.key, e.proposal]),
            ),
          }
        : { keys: groups.todo.map((x) => x.key), proposals: {} },
    );
  }, [register, canWrite, groups]);
}
