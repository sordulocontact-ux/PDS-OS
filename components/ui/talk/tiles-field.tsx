"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PanelModel } from "@/lib/brief-talk/panel";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

/**
 * One's own answer on a screen in tiles (proto brief-questions, version
 * 10): a large field — a sentence, a date, an amount with « € HT », a
 * number — under the tiles or alone. Entrée continues (Maj + Entrée goes
 * to the line of a sentence); « Ajouter » for one more thing to make.
 */
export function TilesField({
  pencil,
  id,
  value,
  onChange,
  invalid,
  errorId,
  onAdd,
  w,
}: {
  pencil: NonNullable<PanelModel["pencil"]>;
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  errorId: string;
  onAdd?: () => void;
  w: TalkWords;
}) {
  const shared = {
    id,
    value,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? errorId : undefined,
    "aria-label": pencil.placeholder,
  };
  const big = "h-12 text-body-xl";
  if (pencil.kind === "text" && !onAdd)
    return (
      <Textarea
        {...shared}
        rows={2}
        maxLength={2000}
        placeholder={pencil.placeholder}
        className="text-body-lg"
        onChange={(e) => onChange(e.target.value)}
      />
    );
  return (
    <div className="flex items-center gap-3">
      <Input
        {...shared}
        type={pencil.kind === "date" ? "date" : "text"}
        inputMode={
          pencil.kind === "money" || pencil.kind === "number"
            ? "decimal"
            : undefined
        }
        autoComplete="off"
        maxLength={200}
        placeholder={pencil.kind === "date" ? undefined : pencil.placeholder}
        className={cn(
          big,
          pencil.kind === "date" ? "max-w-60" : "max-w-xs",
          (pencil.kind === "money" || pencil.kind === "number") &&
            "tabular-nums",
          onAdd && "max-w-none flex-1",
        )}
        onChange={(e) => onChange(e.target.value)}
      />
      {pencil.kind === "money" && (
        <span className="text-body-lg text-[color:var(--text-secondary)]">
          {w.tiles.unit}
        </span>
      )}
      {onAdd && (
        <Button type="button" variant="outline" onClick={onAdd}>
          {w.tiles.add}
        </Button>
      )}
    </div>
  );
}
