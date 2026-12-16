"use client";

import { ShareTotalBadge } from "@/components/deals/share-total-badge";
import { TermLine } from "@/components/deals/term-line";
import { shareLines } from "@/lib/deals/term-format";
import type { PartiesValue } from "@/lib/deals/term-shares";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { FULL, formatShare } from "@/lib/legal/splits/shares";

const t = dealTerms;

/**
 * A split read (proto « Parcours d'un deal » v5, `termValue`): one line a
 * party, its picture or initials, its name, its share in bold on the right.
 * A split not at 100 % (PO read only some shares) says its total in a
 * pill, as its form does. A line written before 02/12/2026 names no party.
 */
export function TermShareList({ value }: { value: PartiesValue }) {
  const lines = shareLines(value);
  const total = value.shares.reduce((sum, s) => sum + s.units, 0);
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1.5">
        {lines.map((line) => (
          <TermLine
            key={line.key}
            name={line.named ? line.name : t.parties.unknown}
            share={line.share}
            avatar={line.named}
          />
        ))}
      </ul>
      {total !== FULL && lines.some((line) => line.named) && (
        <span className="self-start">
          <ShareTotalBadge
            complete={false}
            completeLabel={t.split.total.ok}
            incompleteLabel={t.split.total.todo(formatShare(total))}
          />
        </span>
      )}
    </div>
  );
}
