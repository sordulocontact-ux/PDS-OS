"use client";

import { TermShareList } from "@/components/deals/term-share-list";
import { displayTermValue } from "@/lib/deals/term-format";
import type { PartiesValue, SplitValue } from "@/lib/deals/term-shares";
import type { TermFormat, TermValue } from "@/lib/deals/terms";

/**
 * A term's value on its card (proto « Parcours d'un deal » v5,
 * `termValue`): a split one line a party, anything else in words, its
 * first letter upper-case.
 */
export function TermValueView({
  format,
  value,
}: {
  format: TermFormat;
  value: TermValue;
}) {
  if (format === "parties" || format === "split")
    return <TermShareList value={value as PartiesValue | SplitValue} />;
  return <>{displayTermValue(format, value)}</>;
}
