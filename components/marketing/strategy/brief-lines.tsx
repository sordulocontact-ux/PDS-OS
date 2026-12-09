import type { ReactNode } from "react";

import { FactSourceHint } from "@/components/ui/fact-source-hint";

/** A fact read in a line: its label, its value, its source behind ⓘ (the
 * date of an action on its page; the Brief itself is in cards since the
 * Planche, 04/12/2026). */
export function BriefFact({
  label,
  value,
  source,
}: {
  label: string;
  value: ReactNode;
  source?: string | null;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-0.5 px-4 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
      <span className="text-[color:var(--text-secondary)]">{label}</span>
      <span className="flex min-w-0 items-center gap-1 break-words">
        <span className="min-w-0">{value}</span>
        {source && <FactSourceHint label={source} />}
      </span>
    </div>
  );
}
