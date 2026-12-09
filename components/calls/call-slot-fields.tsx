"use client";

import { FieldFrame } from "@/components/ui/form-layout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { moveStart, slotMinutes, type SlotInput } from "@/lib/calls/slot";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

export type SlotErrors = Partial<Record<keyof SlotInput, string>>;

/**
 * When the call takes place, as in Teams: a day, from one time to another,
 * its length said next to it (computed by code). Moving the start moves the
 * end with it, keeping the length.
 */
export function CallSlotFields({
  idPrefix,
  slot,
  onChange,
  errors,
}: {
  idPrefix: string;
  slot: SlotInput;
  onChange: (slot: SlotInput) => void;
  errors: SlotErrors;
}) {
  const t = fr.calls.schedule;
  const minutes = slotMinutes(slot);
  const field = (key: keyof SlotInput) => ({
    id: `${idPrefix}-${key}`,
    required: true,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${idPrefix}-slot-error` : undefined,
  });
  const messages = (["date", "start", "end"] as const).flatMap((key) =>
    errors[key] ? [{ key, text: errors[key] }] : [],
  );

  return (
    <FieldFrame
      label={t.fieldDate}
      htmlFor={`${idPrefix}-date`}
      required
      error={messages.length > 0 ? messages.map((m) => m.text).join(" ") : null}
      errorId={`${idPrefix}-slot-error`}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
        <Input
          {...field("date")}
          type="date"
          value={slot.date}
          onChange={(e) => onChange({ ...slot, date: e.target.value })}
          className="h-10 w-fit text-base md:text-sm"
        />
        <Label htmlFor={`${idPrefix}-start`} className="sr-only">
          {t.fieldStart}
        </Label>
        <Input
          {...field("start")}
          type="time"
          step={300}
          value={slot.start}
          onChange={(e) => onChange(moveStart(slot, e.target.value))}
          className="h-10 w-fit text-base tabular-nums md:text-sm"
        />
        <span aria-hidden className="text-sm text-muted-foreground">
          {t.to}
        </span>
        <Label htmlFor={`${idPrefix}-end`} className="sr-only">
          {t.fieldEnd}
        </Label>
        <Input
          {...field("end")}
          type="time"
          step={300}
          value={slot.end}
          onChange={(e) => onChange({ ...slot, end: e.target.value })}
          className="h-10 w-fit text-base tabular-nums md:text-sm"
        />
        {minutes !== null && (
          <span className="text-sm text-muted-foreground tabular-nums">
            {t.duration(minutes)}
          </span>
        )}
      </div>
    </FieldFrame>
  );
}
