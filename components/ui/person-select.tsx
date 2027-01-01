"use client";

import { IconChevronDown } from "nucleo-sharp-essential";
import { useState, type ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { PickListDoneContext } from "@/components/ui/pick-list-context";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { selectTriggerClassName } from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** The person a selector shows: their name, what they do here under it. */
export type PersonShown = { name: string; sub: string };

/**
 * A person's selector, always visible (Sacha, 21/12/2026, proto
 * « Sélecteurs »: the Brief du Master, then who validates the delivery file):
 * the closed box shows the person — avatar, name,
 * what they do — or a placeholder, a chevron on the right, and opens a menu
 * under it. The menu holds a `PickList` with its search (`children`): a
 * choice is saved there and closes it (`PickListDoneContext`). The box is
 * the one of `Select` (`selectTriggerClassName`), red when `invalid`. Not
 * editable (`readOnly`): the person alone, as text.
 *
 * `children` receives `hold`: while it is `true` (a window opened from the
 * menu: « Ajouter un ingénieur au Réseau »), a press outside the menu does
 * not close it, the window being outside it.
 */
export function PersonSelect({
  id,
  value,
  placeholder,
  label,
  invalid = false,
  describedBy,
  readOnly = false,
  children,
}: {
  id: string;
  value: PersonShown | null;
  placeholder: string;
  // Its name read aloud, when no label points to it (a place among several).
  label?: string;
  invalid?: boolean;
  describedBy?: string;
  readOnly?: boolean;
  children: (hold: (on: boolean) => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [holding, setHolding] = useState(false);
  const person = value && (
    <>
      <Avatar name={value.name} pictureUrl={null} className="size-7" />
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="truncate font-medium">{value.name}</span>
        {value.sub && (
          <span className="truncate text-caption text-muted-foreground">
            {value.sub}
          </span>
        )}
      </span>
    </>
  );
  if (readOnly)
    return (
      <span id={id} className="flex items-center gap-2.5 text-sm">
        {person ?? <span className="text-muted-foreground">–</span>}
      </span>
    );
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next && holding) return;
        setOpen(next);
      }}
    >
      <PopoverTrigger
        id={id}
        aria-label={label && [label, value?.name].filter(Boolean).join(" : ")}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(
          selectTriggerClassName,
          "h-auto min-h-10 w-72 max-w-full cursor-pointer gap-2.5 py-1.5",
        )}
      >
        {person ?? (
          <span className="min-w-0 flex-1 truncate text-left text-muted-foreground">
            {placeholder}
          </span>
        )}
        <IconChevronDown aria-hidden className="size-4 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(26rem,calc(100vw-2rem))]">
        <div className="min-h-0 overflow-y-auto p-3">
          <PickListDoneContext.Provider value={() => setOpen(false)}>
            {children(setHolding)}
          </PickListDoneContext.Provider>
        </div>
      </PopoverContent>
    </Popover>
  );
}
