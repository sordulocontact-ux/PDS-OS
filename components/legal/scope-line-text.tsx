import { IconCheck, IconLock } from "nucleo-sharp-essential";

import type { ScopeLine } from "@/lib/legal/son-lines";
import { cn } from "@/lib/utils";

/** Where « Projet » or a son stands, in one line (proto
 * « juridique-par-son »): the viewer's gesture in the selection's colour, a
 * check once done, a padlock while closed or waiting for another step. */
export function ScopeLineText({ line }: { line: ScopeLine }) {
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-1.5 text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]",
        line.tone === "me" && "text-[color:var(--selection)]",
      )}
    >
      {line.tone === "done" && (
        <IconCheck
          aria-hidden
          className="size-3.5 shrink-0 text-[color:var(--tone-success-fg)]"
        />
      )}
      {line.tone === "lock" && (
        <IconLock aria-hidden className="size-3 shrink-0" />
      )}
      <span className="truncate">{line.text}</span>
    </span>
  );
}
