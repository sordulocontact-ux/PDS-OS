"use client";

import { SavedAmount } from "@/components/ui/saved-amount";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { FieldValue, Money } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/** The budget of a content: its amount, then, once there is one, whether it
 * is committed. */
export function SheetBudget({
  id,
  value,
  save,
}: {
  id: string;
  value: Money | null;
  save: (value: FieldValue) => Promise<WriteResult>;
}) {
  const { pending, run } = useWriteSubmit(undefined, t.saved);
  const engaged = value?.engaged ?? false;
  return (
    <div className="flex flex-wrap items-start gap-2">
      {value && (
        <SegmentedControl<"yes" | "no">
          aria-label={t.engaged}
          value={engaged ? "yes" : "no"}
          onChange={(next) =>
            next &&
            (next === "yes") !== engaged &&
            run(() => save({ cents: value.cents, engaged: next === "yes" }))
          }
          options={[
            { value: "no", label: t.notEngaged },
            { value: "yes", label: t.engaged },
          ]}
          className={pending ? "pointer-events-none opacity-60" : undefined}
        />
      )}
      <div className="w-36">
        <SavedAmount
          id={id}
          label={t.cards.amount}
          hideLabel
          saved={value?.cents ?? null}
          invalidMessage={t.cards.amountError}
          doneMessage={t.saved}
          onSave={(cents) => save(cents === null ? null : { cents, engaged })}
        />
      </div>
    </div>
  );
}
