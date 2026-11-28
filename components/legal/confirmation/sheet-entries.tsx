import type { ReactNode } from "react";

/** The entries of a block of a side sheet, framed, a hairline between
 * each (a title's contracts). */
export function SheetEntries({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col divide-y divide-[color:var(--border-hairline)] overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card">
      {children}
    </div>
  );
}

/**
 * One entry, stacked to fit a side sheet: who and their roles with the
 * gesture on the right, then the state and its words, then what comes next;
 * an editor opens under it.
 */
export function SheetEntry({
  name,
  detail,
  side,
  state,
  lines,
  below,
}: {
  name: string;
  detail?: string | null;
  side?: ReactNode;
  // The pill and its words (« Licence instrumentale »).
  state?: ReactNode;
  // Grey lines under it (what comes next, a declared agreement).
  lines?: string[];
  below?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-medium break-words">{name}</span>
          {detail && (
            <span className="text-caption break-words text-[color:var(--text-secondary)]">
              {detail}
            </span>
          )}
        </div>
        {side}
      </div>
      {state && (
        <div className="flex flex-wrap items-center gap-2 text-[length:var(--type-body-sm)]">
          {state}
        </div>
      )}
      {lines && lines.length > 0 && (
        <ul className="flex flex-col gap-0.5 text-caption text-[color:var(--text-secondary)]">
          {lines.map((line) => (
            <li key={line} className="break-words">
              {line}
            </li>
          ))}
        </ul>
      )}
      {below}
    </div>
  );
}
