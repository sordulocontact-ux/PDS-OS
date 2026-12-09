"use client";

import { IconTrash } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { IconAction } from "@/components/ui/icon-action";
import { cn } from "@/lib/utils";

/**
 * One party of a split of the master (proto « Parcours d'un deal » v5,
 * `partyRow`): on a soft ground, no outline, its picture or initials, its
 * name and role below, then its share (a range to type, or « le reste »),
 * and a bin for a party added by hand. `pad`: an empty place where the bin
 * would be, so the shares of the rows stay aligned. Used by the negotiation
 * objective, and by the deal memo's split to come.
 */
export function PartyShareRow({
  name,
  role,
  pictureUrl = null,
  share,
  onRemove,
  removeLabel,
  pad = false,
  invalid = false,
}: {
  name: string;
  role: string | null;
  pictureUrl?: string | null;
  share: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
  pad?: boolean;
  // Refused at validation: its ground turns red.
  invalid?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-2 rounded-[var(--radius-md)] px-2.5 py-2 sm:flex-nowrap",
        invalid ? "bg-[var(--tone-danger-bg)]" : "bg-[var(--surface-soft)]",
      )}
    >
      <Avatar name={name} pictureUrl={pictureUrl} />
      <span className="flex min-w-0 flex-1 basis-[calc(100%-3rem)] flex-col sm:basis-auto">
        <span className="truncate text-[length:var(--type-body-sm)] font-medium">
          {name}
        </span>
        {role && (
          <span className="truncate text-[length:var(--type-caption)] text-[color:var(--text-secondary)]">
            {role}
          </span>
        )}
      </span>
      <span className="flex items-center gap-2">
        {share}
        {onRemove ? (
          <IconAction
            label={removeLabel ?? name}
            icon={IconTrash}
            variant="ghost"
            size="icon-sm"
            onClick={onRemove}
          />
        ) : (
          pad && <span aria-hidden className="w-8 shrink-0" />
        )}
      </span>
    </div>
  );
}
