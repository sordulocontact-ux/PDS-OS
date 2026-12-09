import { IconChevronRight } from "nucleo-sharp-essential";

import { ViewLink } from "@/components/ui/view-link";
import type { LineState } from "@/lib/marketing/plan/lines";
import { cn } from "@/lib/utils";

/** An object of the Marketing in one line (the Stratégie, the Direction
 * créative, the Bilan): its name, where it stands, the whole line opens it
 * (proto `.sbar`). */
export function PlanLine({
  title,
  state,
  href,
}: {
  title: string;
  state: LineState;
  href: string;
}) {
  return (
    <ViewLink
      href={href}
      className="flex min-w-0 items-center gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-card px-4 py-3 text-foreground no-underline transition-colors duration-[var(--duration-fast)] hover:bg-[var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
    >
      <span className="font-semibold">{title}</span>
      <StateText state={state} className="ml-auto" />
      <IconChevronRight
        aria-hidden
        className="size-3.5 shrink-0 text-[color:var(--text-tertiary)]"
      />
    </ViewLink>
  );
}

/** « À vous · … » in the selection colour, anything else secondary. */
export function StateText({
  state,
  className,
}: {
  state: LineState | null;
  className?: string;
}) {
  if (!state?.text) return <span className={className} />;
  return (
    <span
      className={cn(
        "min-w-0 truncate text-right text-[length:var(--type-body-sm)]",
        state.mine
          ? "text-[color:var(--selection)]"
          : "text-[color:var(--text-secondary)]",
        className,
      )}
    >
      {state.text}
    </span>
  );
}
