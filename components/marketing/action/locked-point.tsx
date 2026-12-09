import { IconLock } from "nucleo-sharp-essential";

import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type { ActionPoint } from "@/lib/marketing/actions/types";
import { formatDay } from "@/lib/utils/day";

const t = marketingActions;

/** « Se débloque quand l'étape « X » est faite. » / « Se débloque le … » /
 * after the Stratégie: what a point to come waits for (proto `.lockline`). */
export function LockedPoint({ point }: { point: ActionPoint }) {
  const by = point.lockedBy;
  const text = !by
    ? t.lock.strategy
    : "day" in by
      ? by.release
        ? t.lock.onRelease(formatDay(by.day))
        : t.lock.on(formatDay(by.day))
      : "step" in by
        ? t.lock.after(by.step)
        : t.lock.strategy;
  return (
    <p className="flex items-center gap-2 rounded-xl bg-[var(--surface-soft)] px-4 py-3 text-[color:var(--text-secondary)]">
      <IconLock aria-hidden className="size-3.5 shrink-0" />
      <span>{text}</span>
    </p>
  );
}

/** « En attente de X : … » when the point's gesture is someone else's. */
export function WaitingLine({ name, todo }: { name: string; todo: string }) {
  return (
    <p className="text-[color:var(--text-secondary)]">
      {t.lock.waiting(name, todo)}
    </p>
  );
}
