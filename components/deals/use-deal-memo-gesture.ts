"use client";

import { useState, useTransition } from "react";

import { usePublishResult } from "@/components/shell/module/result-banner";
import { toast } from "@/components/ui/toast";
import { MEMO_RESULT_AT, type MemoSaid } from "@/lib/deals/page-memo-results";
import type { WriteResult } from "@/lib/utils/write-result";

/**
 * A gesture on the deal memo written by PDS (proto « Parcours d'un deal »
 * v5): pending while it runs, its error kept beside it, then the action's
 * own toast (« Deal memo validé ») and, where the gesture was made, the
 * banner that says what follows (`said`, ResultBanner at MEMO_RESULT_AT):
 * the same as useWriteSubmit, with a banner longer than its toast.
 */
export function useDealMemoGesture(onDone?: () => void) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const publish = usePublishResult();

  function run(task: () => Promise<WriteResult>, said: MemoSaid) {
    setError(null);
    startTransition(async () => {
      const result = await task();
      if (!result.ok) return setError(result.error);
      if (!result.notice) toast.success(`${result.done ?? said.done}.`);
      publish(
        { ok: true, notice: result.notice, ...said, at: MEMO_RESULT_AT },
        undefined,
        { toast: false },
      );
      onDone?.();
    });
  }

  return { pending, error, setError, run };
}
