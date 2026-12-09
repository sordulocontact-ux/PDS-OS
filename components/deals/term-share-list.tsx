"use client";

import { ShareTotalBadge } from "@/components/deals/share-total-badge";
import { Avatar } from "@/components/ui/avatar";
import { shareLines } from "@/lib/deals/term-format";
import type { PartiesValue, SplitValue } from "@/lib/deals/term-shares";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { FULL, formatShare } from "@/lib/legal/splits/shares";

const t = dealTerms;

/**
 * A split read (proto « Parcours d'un deal » v5, `termValue`): one line a
 * party, its picture or initials, its name (its role below in a songwriting
 * split), its share in bold on the right. A split not at 100 % (PO read
 * only some shares) says its total in a pill, as its form does. A line
 * written before 02/12/2026 names no party: its role, or nothing.
 */
export function TermShareList({ value }: { value: PartiesValue | SplitValue }) {
  const lines = shareLines(value);
  const total = value.shares.reduce((sum, s) => sum + s.units, 0);
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1.5">
        {lines.map((line) => (
          <li
            key={line.key}
            className="flex min-w-0 items-center justify-between gap-3"
          >
            <span className="flex min-w-0 items-center gap-2">
              {line.named && (
                <Avatar name={line.name} pictureUrl={null} className="size-6" />
              )}
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-body-md font-normal">
                  {line.named ? line.name : (line.role ?? t.parties.unknown)}
                </span>
                {line.named && line.role && (
                  <span className="truncate text-caption font-normal text-[color:var(--text-secondary)]">
                    {line.role}
                  </span>
                )}
              </span>
            </span>
            <b className="shrink-0 text-body-md font-semibold">
              {line.share}
            </b>
          </li>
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
