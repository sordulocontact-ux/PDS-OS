"use client";

import { IconLink, IconXmark } from "nucleo-sharp-essential";
import Link from "next/link";

import { linkHref, type PoLink } from "@/lib/assistant/links";
import { assistant } from "@/lib/i18n/fr/assistant";
import { cn } from "@/lib/utils";

const fr = { assistant };

// A chip under or above a question to PO: a linked record, a joined table.
export const chipClass =
  "inline-flex h-7 max-w-full items-center gap-1.5 rounded-md border border-[color:var(--border-hairline)] bg-background pl-2 text-caption text-[color:var(--text-primary)] [&_svg]:size-3.5 [&_svg]:shrink-0";

// Its « Retirer », in the box.
export const chipRemoveClass =
  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)]";

/**
 * The PDS OS records linked to a question: in the box, each with « Retirer »
 * (`onRemove`); under a sent question, each opens its page.
 */
export function LinkChips({
  links,
  onRemove,
  className,
}: {
  links: PoLink[];
  onRemove?: (link: PoLink) => void;
  className?: string;
}) {
  const t = fr.assistant.links;
  if (links.length === 0) return null;
  return (
    <ul aria-label={t.list} className={cn("flex flex-wrap gap-1.5", className)}>
      {links.map((link) => {
        const body = (
          <>
            <IconLink
              aria-hidden
              className="text-[color:var(--text-tertiary)]"
            />
            <span className="truncate">{link.label}</span>
            <span className="shrink-0 text-[color:var(--text-tertiary)]">
              {t.kinds[link.group]}
            </span>
          </>
        );
        return (
          <li key={`${link.group}:${link.id}`} className="max-w-full">
            {onRemove ? (
              <span className={chipClass}>
                {body}
                <button
                  type="button"
                  onClick={() => onRemove(link)}
                  aria-label={t.remove(link.label)}
                  className={chipRemoveClass}
                >
                  <IconXmark aria-hidden />
                </button>
              </span>
            ) : (
              <Link
                href={linkHref(link)}
                className={cn(
                  chipClass,
                  "pr-2 hover:bg-[var(--control-bg-hover)]",
                )}
              >
                {body}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
