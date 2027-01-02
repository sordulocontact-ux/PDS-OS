"use client";

import { IconTrash } from "nucleo-sharp-essential";
import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DataTableGroupCell,
  DataTableGroupRow,
} from "@/components/ui/data-table";
import { IconAction } from "@/components/ui/icon-action";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { BreakdownCategory } from "@/lib/budget/breakdown";
import { removeCategory, renameCategory } from "@/lib/budget/breakdown-actions";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { formatAmount } from "@/lib/utils/money";

const fr = { budgetBreakdown, dialogs };

/** A category's band: its name, written in place, and what its lines add up
 * to (« sur 10 000 € » when the Finance gave it an amount). Empty, it goes
 * at once; with lines, they are said to stay. */
export function BreakdownCategoryRow({
  projectId,
  category,
  canCut,
}: {
  projectId: string;
  category: BreakdownCategory;
  canCut: boolean;
}) {
  const t = fr.budgetBreakdown;
  const [asking, setAsking] = useState(false);
  const { pending, error, run } = useWriteSubmit(() => setAsking(false), "");
  const { id, name, ceilingCents, lines, totalCents } = category;
  const written = canCut && id !== null;
  const remove = () => id && run(() => removeCategory(projectId, id));
  return (
    <DataTableGroupRow>
      <DataTableGroupCell fill className={written ? "py-1 pl-2!" : undefined}>
        {written ? (
          <SavedInput
            cell
            id={`bd-label-cat-${id}`}
            label={t.category.name}
            value={name}
            maxLength={120}
            doneMessage=""
            className="font-semibold"
            onSave={(value) => renameCategory(projectId, id, value)}
          />
        ) : (
          <span className="block truncate font-semibold">{name}</span>
        )}
        {!asking && error && (
          <FieldError id={`bd-cat-${id}-error`}>{error}</FieldError>
        )}
      </DataTableGroupCell>
      <DataTableGroupCell fill hideBelow="lg" />
      <DataTableGroupCell hideBelow="sm" className="w-52" />
      <DataTableGroupCell align="end" className="w-36 tabular-nums">
        <span className="px-2 font-semibold">
          {formatAmount(totalCents, { ht: false })}
        </span>
        {ceilingCents !== null && (
          <span className="block px-2 text-caption text-[color:var(--text-secondary)]">
            {t.ceiling(formatAmount(ceilingCents, { ht: false }))}
          </span>
        )}
      </DataTableGroupCell>
      <DataTableGroupCell className="w-14">
        {written && (
          <span className="flex justify-end">
            <IconAction
              variant="ghost"
              size="icon-sm"
              label={t.category.remove(name)}
              icon={IconTrash}
              busy={pending}
              onClick={() => (lines.length > 0 ? setAsking(true) : remove())}
            />
          </span>
        )}
        {asking && (
          <ConfirmDialog
            open
            onOpenChange={setAsking}
            title={t.category.removeTitle}
            description={t.category.removeBody(name, lines.length)}
            cancelLabel={fr.dialogs.cancel}
            closeLabel={fr.dialogs.close}
            confirmLabel={t.line.remove}
            pending={pending}
            error={error}
            destructive
            onConfirm={remove}
          />
        )}
      </DataTableGroupCell>
    </DataTableGroupRow>
  );
}
