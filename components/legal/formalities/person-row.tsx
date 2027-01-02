"use client";

import { IconChevronRight } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { cn } from "@/lib/utils";

const t = legalBulletin.people;

/** One line of « Participants et parts »: who, whether they sign, their
 * share; the chevron opens what is rarely changed (their name, their IPI,
 * their contract) under it. */
export function PersonRow({
  id,
  name,
  sub,
  note,
  signs,
  share,
  open,
  lacking,
  onToggle,
  children,
}: {
  id: string;
  name: string;
  sub: string;
  // What waits for this person's line, under it.
  note?: ReactNode;
  signs: ReactNode;
  share: ReactNode;
  open: boolean;
  // Something in red inside, while closed.
  lacking: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const hidden = lacking && !open;
  return (
    <li className="border-[color:var(--border-hairline)] not-first:border-t">
      <div className="grid min-h-14 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 @xl:grid-cols-[2rem_minmax(0,1fr)_auto_auto]">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-expanded={open}
          aria-controls={`${id}-detail`}
          aria-label={t.details(name)}
          data-to-confirm={hidden ? "" : undefined}
          onClick={onToggle}
        >
          <IconChevronRight
            aria-hidden
            className={cn(
              "size-4 transition-transform duration-[var(--duration-base)] motion-reduce:transition-none",
              open && "rotate-90",
            )}
          />
        </Button>
        <span className="flex min-w-0 flex-col">
          <span className="font-semibold break-words">{name}</span>
          <span className="text-caption text-muted-foreground">{sub}</span>
          {note}
          {hidden && (
            <span className="text-caption font-medium text-error">
              {t.inDetail}
            </span>
          )}
        </span>
        <span className="flex justify-end @xl:order-last">{share}</span>
        <span className="col-start-2 flex min-h-8 items-center @xl:col-start-auto">
          {signs}
        </span>
      </div>
      {open && (
        <div id={`${id}-detail`} className="pt-1 pb-5 @xl:pl-11">
          {children}
        </div>
      )}
    </li>
  );
}
