"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback } from "react";

import { usePublishResult } from "@/components/shell/module/result-banner";
import type { WriteDone } from "@/lib/utils/write-result";

const pathOf = (href: string) => new URL(href, "http://pds.local").pathname;

/**
 * After an answer to PO's question in « Les 8 dimensions » (as the
 * Cadrage's useNextQuestion): the banner says what was recorded, without a
 * toast — there are many answers —, above the next question the server
 * chooses (`afterHref`). A result that opens the viewer's next step on
 * another page (withOutcome: the last arbitration) goes there instead; one
 * that points at this very page still moves on to the next question.
 */
export function useAfterAnswer(afterHref: string) {
  const router = useRouter();
  const pathname = usePathname();
  const publish = usePublishResult();
  return useCallback(
    (result: WriteDone) => {
      publish(result, undefined, { toast: false });
      if (!result.open || pathOf(result.open.href) === pathname)
        router.push(afterHref);
    },
    [afterHref, pathname, publish, router],
  );
}
