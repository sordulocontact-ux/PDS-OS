import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * What PO proposes for a field of a form, under its control (the concept of
 * a Fiche, the intention or the tone of the Brief créatif): the words
 * proposed, what was said (`quote`), then the gestures that take them or put
 * them aside (`children`). Nothing is written until one is clicked. `error`:
 * still to decide after a refused sending. `id`: where that sending leads.
 */
export function ProposalPanel({
  id,
  text,
  quote,
  error = false,
  children,
}: {
  id?: string;
  text: string;
  quote?: string | null;
  error?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-transparent bg-[var(--surface-soft)] px-4 py-3",
        error && "border-error",
      )}
    >
      <div className="flex flex-col gap-0.5 text-sm">
        <p className="whitespace-pre-line">{text}</p>
        {quote && (
          <p className="break-words text-[color:var(--text-secondary)]">
            « {quote} »
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
