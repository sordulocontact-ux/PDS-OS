import { IconPlus } from "nucleo-sharp-essential";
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

const row =
  "grid w-full min-w-0 gap-x-6 gap-y-2 px-4 py-3 text-left @2xl:grid-cols-[minmax(12rem,18rem)_1fr]";

/**
 * A person of the Dossier as a line (Sacha, 17/12/2026: « le même design
 * partout », the lines of « Questions sur les sons »): on the left their
 * initials, name and role (`sub`), on the right what is known of them,
 * `value` (an agreement) or `text` in the secondary ink, `note` under it.
 * `slot`: nothing known yet, a dashed « + slot » pill when `onClick` opens
 * it, else the words alone. `error`: in red in place, from the first try.
 * `children`: open, the controls under the line. The same props as
 * PersonCard, so a caller swaps one for the other.
 */
export function PersonLine({
  id,
  name,
  sub,
  value,
  text,
  note,
  slot,
  error,
  errorId,
  onClick,
  actionLabel,
  children,
}: {
  id?: string;
  name: string;
  sub?: string | null;
  value?: ReactNode;
  text?: ReactNode;
  note?: ReactNode;
  slot?: string;
  error?: string | null;
  errorId?: string;
  onClick?: () => void;
  actionLabel?: string;
  children?: ReactNode;
}) {
  const who = (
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
  );

  if (children !== undefined)
    return (
      <div id={id} className="flex min-w-0 flex-col">
        <div className={row}>{who}</div>
        <div className="px-4 pb-4">
          <div className="flex min-w-0 flex-col gap-3 rounded-lg bg-[var(--control-bg-soft)] p-4">
            {children}
          </div>
        </div>
      </div>
    );

  const empty = slot !== undefined;
  const answer = (
    <span className="flex min-h-[1.875rem] min-w-0 flex-col justify-center gap-1">
      {empty ? (
        onClick ? (
          <span
            className={cn(
              dashedChipClass,
              "self-start",
              error && "border-error text-error",
            )}
          >
            <IconPlus aria-hidden className="size-3.5" />
            {slot}
          </span>
        ) : (
          <span className="text-[color:var(--text-tertiary)]">{slot}</span>
        )
      ) : (
        <>
          {value !== undefined && (
            <span className="font-medium break-words">{value}</span>
          )}
          {text !== undefined && (
            <span className="break-words text-[color:var(--text-secondary)]">
              {text}
            </span>
          )}
          {note}
        </>
      )}
      {error && (
        <span id={errorId} className="text-caption font-medium text-error">
          {error}
        </span>
      )}
    </span>
  );

  if (!onClick)
    return (
      <div id={id} className={row} data-missing={error ? "" : undefined}>
        {who}
        {answer}
      </div>
    );
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      aria-label={actionLabel}
      aria-describedby={error ? errorId : undefined}
      // The first line in red takes the focus after a sending.
      data-missing={error ? "" : undefined}
      className={cn(
        row,
        "cursor-pointer transition-[background-color] duration-[var(--duration-fast)] outline-none hover:bg-[var(--control-bg-hover)] focus-visible:bg-[var(--control-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[color:var(--selection)]",
      )}
    >
      {who}
      {answer}
    </button>
  );
}
