"use client";

import { IconMinus, IconPlus } from "nucleo-sharp-essential";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * A small whole number chosen with « − » and « + », its value always in
 * sight between them (the Brief's « Allers-retours inclus », 0 to 20): no
 * field to open, no digit to type. Empty (`value` null) it says `emptyLabel`
 * in grey; « + » then starts at `startAt` (else `min`), and « − » at `min`
 * empties it again when `clearable`. `format` writes the number (« 2
 * allers-retours »). `compact`: a bare number, tight between its buttons (a
 * position's count); `clearIcon`: what « − » shows once it empties the value.
 * `readOnly`: the value alone, as text.
 */
export function NumberStepper({
  value,
  onChange,
  min,
  max,
  startAt,
  clearable = false,
  format,
  emptyLabel,
  label,
  lessLabel,
  moreLabel,
  disabled = false,
  readOnly = false,
  compact = false,
  clearIcon,
  id,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  min: number;
  max: number;
  startAt?: number;
  clearable?: boolean;
  format: (value: number) => string;
  emptyLabel: string;
  // The group's name, read by screen readers.
  label: string;
  lessLabel: string;
  moreLabel: string;
  disabled?: boolean;
  readOnly?: boolean;
  compact?: boolean;
  clearIcon?: React.ReactNode;
  id?: string;
}) {
  const shown = (
    <output
      id={id}
      className={cn(
        "text-center text-sm tabular-nums",
        compact ? "min-w-7" : "min-w-36 px-2",
        value === null ? "text-muted-foreground" : "font-medium",
      )}
    >
      {value === null ? emptyLabel : format(value)}
    </output>
  );
  if (readOnly) return shown;
  const less = () =>
    onChange(
      value === null
        ? null
        : value > min
          ? value - 1
          : clearable
            ? null
            : value,
    );
  const more = () =>
    onChange(
      value === null ? Math.min(max, startAt ?? min) : Math.min(max, value + 1),
    );
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={lessLabel}
        disabled={disabled || value === null || (value <= min && !clearable)}
        onClick={less}
      >
        {clearIcon && value !== null && value <= min ? (
          clearIcon
        ) : (
          <IconMinus aria-hidden />
        )}
      </Button>
      {shown}
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={moreLabel}
        disabled={disabled || (value !== null && value >= max)}
        onClick={more}
      >
        <IconPlus aria-hidden />
      </Button>
    </div>
  );
}
