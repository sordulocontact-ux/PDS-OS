import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

/** A block of the list (one card, Sacha 17/12/2026: « les cartes ont un
 * fond »): its creators, then the publisher(s) representing them, once,
 * slightly indented under a dashed hairline. */
export const holderCardClass =
  "@container flex min-w-0 flex-col divide-y divide-[color:var(--border-hairline)] rounded-xl border border-[color:var(--border-hairline)] bg-card";

/**
 * Who a line of the split is (Répartition, Sacha 17/12/2026): neutral
 * initials as everywhere in the app, the name, a pill beside it (« C'est
 * vous », an answer), and what is said under it (whom a publisher
 * represents, « Issu du deal », why a link cannot be sent). A publisher's
 * initials sit in a rounded square: it is a structure, not a person.
 */
export function HolderWho({
  name,
  organization = false,
  pill,
  sub,
  className,
}: {
  name: string;
  organization?: boolean;
  pill?: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("flex min-h-10 min-w-0 items-center gap-2.5", className)}
    >
      <Avatar
        name={name}
        pictureUrl={null}
        className={cn(organization && "rounded-[var(--radius-sm)]")}
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold break-words">{name}</span>
          {pill}
        </div>
        {sub}
      </div>
    </div>
  );
}

/** A line under a name, in the secondary ink. */
export function HolderNote({ children }: { children: ReactNode }) {
  return (
    <span className="text-[length:var(--type-body-sm)] break-words text-[color:var(--text-secondary)]">
      {children}
    </span>
  );
}
