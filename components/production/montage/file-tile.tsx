import {
  IconFile,
  IconFolderOpen,
  IconLink,
  IconPenWriting2,
} from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const ICONS = {
  folder: IconFolderOpen,
  file: IconFile,
  link: IconLink,
  note: IconPenWriting2,
} as const;

export type TileKind = keyof typeof ICONS;

/** Two columns, one on a phone. */
export const fileTilesClass = "grid max-w-2xl grid-cols-1 gap-2 sm:grid-cols-2";

const box =
  "flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-lg bg-[var(--surface-soft)] px-3 py-2.5";

/**
 * A file, a folder or a link someone is given (the edit's rushes, its Brief,
 * its references; Sacha, 01/01/2027: « une icône pour montrer que c'est des
 * fichiers »): its icon, its name, where it is. Opens in a new tab when it
 * has an address; `action`: a gesture at its end.
 */
export function FileTile({
  kind,
  name,
  detail,
  href,
  action,
}: {
  kind: TileKind;
  name: string;
  detail?: string | null;
  href?: string | null;
  action?: ReactNode;
}) {
  const Icon = ICONS[kind];
  const body = (
    <>
      <Icon
        aria-hidden
        className="size-4.5 shrink-0 text-[color:var(--text-secondary)]"
      />
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "text-body-sm font-medium break-words",
            kind !== "note" && "line-clamp-2",
          )}
        >
          {name}
        </span>
        {detail && (
          <span className="truncate text-caption text-[color:var(--text-secondary)]">
            {detail}
          </span>
        )}
      </span>
    </>
  );
  return (
    <li className="relative flex min-w-0">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            box,
            "text-foreground no-underline outline-offset-2 hover:bg-[var(--surface-sunken)] focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]",
            action && "pr-12",
          )}
        >
          {body}
        </a>
      ) : (
        <div className={cn(box, action && "pr-12")}>{body}</div>
      )}
      {action && (
        <span className="absolute top-1/2 right-2 -translate-y-1/2">
          {action}
        </span>
      )}
    </li>
  );
}

/** « vimeo.com »: where a link leads, null when it is no address. */
export function hostOf(url: string): string | null {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** A link's name when it has none: its address without the protocol. */
export const shortUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
