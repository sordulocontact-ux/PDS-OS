"use client";

import { IconArrowUp, IconStop } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { assistant } from "@/lib/i18n/fr/assistant";
import { cn } from "@/lib/utils";

const fr = { assistant };

/** The last button of PO's box: send (filled, the only one that is), or
 * stop while PO answers. */
export function ComposerSend({
  busy,
  onStop,
  square = false,
}: {
  busy: boolean;
  onStop: () => void;
  // Square corners (Finance's « Je veux… »).
  square?: boolean;
}) {
  const t = fr.assistant;
  return busy ? (
    <Button
      type="button"
      size="icon-sm"
      variant="outline"
      onClick={onStop}
      aria-label={t.stop}
      className="ml-1 shrink-0 border-[color:var(--border-hairline)]"
    >
      <IconStop aria-hidden className="size-4" />
    </Button>
  ) : (
    <Button
      type="submit"
      size="icon-sm"
      aria-label={t.send}
      className={cn("ml-1 shrink-0", square && "rounded-none")}
    >
      <IconArrowUp aria-hidden className="size-4" />
    </Button>
  );
}
