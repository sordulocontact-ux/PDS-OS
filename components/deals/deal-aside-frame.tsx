import type { ReactNode } from "react";

import { PageAsideHost } from "@/components/shell/page-aside";

/**
 * The room of a frame anchored at the right of the deal's page (`PageAside`,
 * the step-by-step definition of the terms): the page's blocks keep their
 * column and their spacing, the frame takes a column beside them and the
 * blocks narrow to make room, with no shadow nor scrim.
 */
export function DealAsideFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-start gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-[var(--section-gap)]">
        {children}
      </div>
      <PageAsideHost />
    </div>
  );
}
