"use client";

import { IconChevronUp, IconSparkle3 } from "nucleo-sharp-essential";
import { useEffect, useRef } from "react";

/**
 * The question panel folded by its cross (proto brief-questions, version
 * 13): one line, « Reprendre les questions · reste n », that opens it
 * again. It takes the focus when it appears.
 */
export function PanelResume({
  label,
  onOpen,
}: {
  label: string;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl border border-[color:var(--border-default)] bg-[var(--surface-raised)] px-4 text-left text-body-md font-semibold shadow-elevation-1 outline-none hover:bg-[var(--surface-soft)] focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-14 max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[env(safe-area-inset-bottom)]"
    >
      <IconSparkle3 aria-hidden className="size-4 shrink-0" />
      <span className="min-w-0 flex-1">{label}</span>
      <IconChevronUp aria-hidden className="size-4 shrink-0" />
    </button>
  );
}
