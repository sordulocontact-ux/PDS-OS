import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { chipClass } from "@/components/ui/name-chip";
import { cn } from "@/lib/utils";

/** The dashed pill of a line still to fill (« + Ajouter », « + Choisir
 * l'accord »): one look for every line of the Dossier. */
export const dashedChipClass = cn(
  chipClass,
  "border border-dashed border-[color:var(--border-default)] bg-transparent px-3 text-[color:var(--text-secondary)]",
);

/** A line of the Confirmation: what it is about on the left, what is known
 * of it or its control on the right, one under the other on a phone. Shared
 * by the people and the project's rules, so their columns align. */
export const sonLineRow =
  "grid w-full min-w-0 gap-x-6 gap-y-2 px-4 py-3 @2xl:grid-cols-[minmax(0,1fr)_20rem]";

/**
 * A person of the Dossier as a line (Sacha, 17/12/2026: « le même design
 * partout »): on the left their initials, name and role (`sub`), on the
 * right what is known of them, `value` (an agreement) or `text` in the
 * secondary ink, `note` under it. `control`: what chooses it, already there
 * (Sacha, 01/01/2027: nothing to open to learn how to fill it). `below`:
 * under the line on its whole width (why no agreement). `error`: in red in
 * place, from the first try.
 */
export function PersonLine({
  id,
  name,
  sub,
  value,
  text,
  note,
  control,
  below,
  error,
}: {
  id?: string;
  name: string;
  sub?: string | null;
  value?: ReactNode;
  text?: ReactNode;
  note?: ReactNode;
  control?: ReactNode;
  below?: ReactNode;
  error?: string | null;
}) {
  return (
    <div id={id} className={sonLineRow} data-missing={error ? "" : undefined}>
      <span className="flex min-h-[1.875rem] min-w-0 items-center gap-2.5">
        <Avatar name={name} pictureUrl={null} className="size-7" />
        <span className="flex min-w-0 flex-col">
          <span className="font-medium break-words">{name}</span>
          {sub && (
            <span className="text-caption break-words text-[color:var(--text-secondary)]">
              {sub}
            </span>
          )}
        </span>
      </span>
      <div className="flex min-h-[1.875rem] min-w-0 flex-col justify-center gap-1">
        {control}
        {value !== undefined && (
          <span className="font-medium break-words">{value}</span>
        )}
        {text !== undefined && (
          <span className="break-words text-[color:var(--text-secondary)]">
            {text}
          </span>
        )}
        {note}
        {error && (
          <span className="text-caption font-medium text-error">{error}</span>
        )}
      </div>
      {below && <div className="min-w-0 pt-2 @2xl:col-span-2">{below}</div>}
    </div>
  );
}
