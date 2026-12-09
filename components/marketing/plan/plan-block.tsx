import { IconChevronRight } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A block of the Marketing page that folds (Ibé, « fermer les trucs »;
 * proto `.blk`): its title, a count or a value on its right, its rows
 * under it. A native disclosure: no script to open it.
 */
export function PlanBlock({
  id,
  title,
  count,
  value,
  open = true,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  value?: ReactNode;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      open={open}
      className="group overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-4 py-3 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--focus-ring)] [&::-webkit-details-marker]:hidden">
        <IconChevronRight
          aria-hidden
          className="size-3.5 shrink-0 text-[color:var(--text-secondary)] transition-transform duration-[var(--duration-base)] group-open:rotate-90 motion-reduce:transition-none"
        />
        <span className="font-semibold">{title}</span>
        {count !== undefined && (
          <span className="text-[color:var(--text-tertiary)] tabular-nums">
            {count}
          </span>
        )}
        {value && <span className="ml-auto min-w-0 text-right">{value}</span>}
      </summary>
      <div
        className={cn(
          "flex flex-col border-t border-[color:var(--border-hairline)]",
          "[&>*+*]:border-t [&>*+*]:border-[color:var(--border-hairline)]",
        )}
      >
        {children}
      </div>
    </details>
  );
}
