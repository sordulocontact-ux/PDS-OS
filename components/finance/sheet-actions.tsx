import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { RowAction } from "@/components/ui/row-actions";
import { financeSheet } from "@/lib/i18n/fr/finance-home";

/** The gestures of a row, as outline buttons at the foot of its side sheet
 * (a spend, a recurring charge): nothing when there is none. */
export function SheetActions({ actions }: { actions: RowAction[] }) {
  if (actions.length === 0) return null;
  return (
    <div
      role="group"
      aria-label={financeSheet.actions}
      className="flex flex-wrap gap-2"
    >
      {actions.map((a) => {
        const Icon = a.icon;
        return (
          <Button
            key={a.key}
            variant="outline"
            size="sm"
            onClick={a.onSelect}
            render={a.href ? <Link href={a.href} /> : undefined}
          >
            {Icon && <Icon aria-hidden data-icon="inline-start" />}
            {a.label}
          </Button>
        );
      })}
    </div>
  );
}
