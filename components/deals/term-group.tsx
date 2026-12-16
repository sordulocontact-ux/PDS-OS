import { IconTriangleWarning } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * One group of the section « Négociation » (proto
 * docs/protos/negociation-deal.html, v1): its name, how many terms it holds,
 * what is worth saying about them (« 1 hors objectif », in the warning tone),
 * its gesture on the right when the group holds one, then its terms.
 */
export function TermGroup({
  title,
  count,
  warn,
  action,
  children,
  className,
}: {
  title: string;
  count: number;
  warn?: string | null;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={title}
      className={cn("flex flex-col gap-2.5", className)}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h3 className="text-body-md font-semibold">{title}</h3>
        <span className="text-body-sm text-[color:var(--text-tertiary)] tabular-nums">
          {count}
        </span>
        {warn && (
          <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-[color:var(--tone-warning-fg)]">
            <IconTriangleWarning aria-hidden className="size-3.5" />
            {warn}
          </span>
        )}
        {action && <span className="ml-auto">{action}</span>}
      </div>
      {children}
    </section>
  );
}
