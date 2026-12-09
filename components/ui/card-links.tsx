import type { ReactNode } from "react";

import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";

export type CardLink = {
  key: string;
  href: string;
  title: ReactNode;
  // One quiet line under it: where, when.
  sub?: string;
};

/**
 * A card's short list of links (the home's « Aussi à vous », « À venir »,
 * the deals to validate): each line its name in semi-bold and one quiet line
 * under it, opening its page. Lines are listed, never wrapped in a sentence
 * that counts them (Sacha 02/12/2026: « Encore 2 actions » said nothing).
 */
export function CardLinks({ items }: { items: CardLink[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="-mx-2 flex flex-col gap-0.5">
      {items.map((item) => (
        <li key={item.key}>
          <ViewLink
            href={item.href}
            className={cn(
              "flex flex-col gap-0.5 rounded-lg px-2 py-1.5 no-underline",
              "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              "[@media(hover:hover)]:hover:bg-[var(--surface-soft)]",
            )}
          >
            <span className="line-clamp-2 text-body-sm font-semibold text-[color:var(--text-primary)]">
              {item.title}
            </span>
            {item.sub && (
              <span className="truncate text-caption text-[color:var(--text-tertiary)]">
                {item.sub}
              </span>
            )}
          </ViewLink>
        </li>
      ))}
    </ul>
  );
}
