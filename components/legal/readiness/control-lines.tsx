import { IconCheck, IconChevronRight } from "nucleo-sharp-essential";

import { ViewLink } from "@/components/ui/view-link";
import type { ReadinessControl } from "@/lib/legal/readiness/controls";
import { cn } from "@/lib/utils";

import { controlLine } from "./control-text";

/**
 * The controls that do not block (« À suivre ») or are done (« Fait »), one
 * line each (proto validé le 07/12/2026): what it is, where it stands, the
 * whole line opens where it is done. Label left, state right, as every
 * line of the Juridique (17/12/2026).
 */
export function ControlLines({
  rows,
  viewer,
  done = false,
}: {
  rows: ReadinessControl[];
  viewer: string | null;
  done?: boolean;
}) {
  return (
    <ul className="@container flex flex-col divide-y divide-[color:var(--border-hairline)] rounded-xl border border-[color:var(--border-hairline)] bg-card">
      {rows.map((c) => {
        const line = controlLine(c, viewer);
        const body = (
          <>
            <span
              aria-hidden
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-full",
                done
                  ? "bg-foreground text-background [&_svg]:size-2.5"
                  : "border-[1.5px] border-[color:var(--border-default)]",
                line.mine && "border-[color:var(--selection)]",
              )}
            >
              {done && <IconCheck />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1 @2xl:grid @2xl:grid-cols-[minmax(11rem,16.25rem)_1fr] @2xl:items-center @2xl:gap-x-6">
              <span className="font-medium break-words">{c.label}</span>
              <span
                className={cn(
                  "break-words",
                  line.mine
                    ? "text-[color:var(--selection)]"
                    : "text-[color:var(--text-secondary)]",
                )}
              >
                {line.text}
              </span>
            </span>
            {c.href && !done && (
              <IconChevronRight
                aria-hidden
                className="size-4 shrink-0 text-[color:var(--text-tertiary)]"
              />
            )}
          </>
        );
        const cls = "flex items-center gap-3 px-4 py-3";
        return (
          <li key={c.key}>
            {c.href && !done ? (
              <ViewLink
                href={c.href}
                className={cn(
                  cls,
                  "[transition:var(--transition-control)] hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]",
                )}
              >
                {body}
              </ViewLink>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
