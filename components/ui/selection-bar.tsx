"use client";

import { IconXmark } from "nucleo-sharp-essential";
import { memo, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useRowSelection } from "@/components/ui/row-selection";
import { records } from "@/lib/i18n/fr/records";
import { cn } from "@/lib/utils";

const fr = { records };

/**
 * The bar floating at the bottom of the screen once a row of a list is
 * ticked (RowSelection): how many, the list's gestures on them (`children`),
 * then let go of the selection (✕ or Escape). `paused`: a dialog opened
 * from the bar handles its own Escape. It rises from the bottom and sinks
 * back when the last row is let go (after Accordee, Sacha 29/11/2026),
 * showing what it showed until it is gone; mounted from the first tick on.
 */
export function SelectionBar({
  paused = false,
  children,
}: {
  paused?: boolean;
  children: React.ReactNode;
}) {
  const t = fr.records.selection;
  const { selected, clear } = useRowSelection();
  const count = selected.length;
  const open = count > 0;
  // The last count shown, kept while the bar sinks away (adjusted while
  // rendering, React's « storing information from previous renders »).
  const [shown, setShown] = useState(count);
  if (open && count !== shown) setShown(count);

  useEffect(() => {
    if (count === 0 || paused) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") clear();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [count, paused, clear]);

  if (shown === 0) return null;
  return (
    <div
      role="toolbar"
      aria-label={t.bar}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "surface-glass fixed inset-x-0 bottom-[calc(max(1.5rem,env(safe-area-inset-bottom))+var(--preprod-bar-clearance,0px))] z-40 mx-auto flex w-fit items-center gap-1 rounded-full bg-[var(--surface-glass)] py-1.5 pr-1.5 pl-5 text-[color:var(--text-primary)] shadow-[var(--elevation-3)] backdrop-blur-[var(--glass-panel-blur)] transition-[opacity,translate] ease-[var(--ease-out)] motion-reduce:transition-opacity starting:translate-y-3 starting:opacity-0",
        open
          ? "duration-[var(--duration-slide)]"
          : "pointer-events-none translate-y-3 opacity-0 duration-[var(--duration-fast)] motion-reduce:translate-y-0",
      )}
    >
      <span
        aria-live="polite"
        className="mr-3 text-[length:var(--type-body-md)] font-medium whitespace-nowrap tabular-nums"
      >
        {t.count(shown)}
      </span>
      <Kept frozen={!open}>{children}</Kept>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={t.clear}
        onClick={clear}
      >
        <IconXmark aria-hidden />
      </Button>
    </div>
  );
}

// The bar's gestures as they were when the last row was let go: while it
// sinks away its children stop re-rendering (the list renders none once the
// selection is empty, which would shrink the bar on its way out).
const Kept = memo(
  function Kept({ children }: { frozen: boolean; children: React.ReactNode }) {
    return children;
  },
  (_previous, next) => next.frozen,
);
