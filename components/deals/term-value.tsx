"use client";

import { TermRightsView } from "@/components/deals/term-rights-view";
import { TermShareList } from "@/components/deals/term-share-list";
import { displayTermValue } from "@/lib/deals/term-format";
import type { RightsValue } from "@/lib/deals/term-rights";
import type { PartiesValue } from "@/lib/deals/term-shares";
import type { TermFormat, TermValue } from "@/lib/deals/terms";

/**
 * A term's value on its card (proto « Parcours d'un deal » v5,
 * `termValue`): a split one line a party, the artist's rights line by line
 * (its share, its publisher's, « Non attribué »), anything else in words,
 * its first letter upper-case.
 */
export function TermValueView({
  format,
  value,
}: {
  format: TermFormat;
  value: TermValue;
}) {
  if (format === "parties")
    return <TermShareList value={value as PartiesValue} />;
  if (format === "rights")
    return <TermRightsView value={value as RightsValue} />;
  return <>{displayTermValue(format, value)}</>;
}
