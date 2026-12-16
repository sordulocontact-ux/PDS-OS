"use client";

import { IconCheck, IconPenWriting2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { IconArrowRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** One answer of the panel: numbered, a hairline above, the arrow shown on
 * the row hovered or focused. */
export type PanelRow = {
  key: string;
  label: string;
  sub?: string | null;
  // The current answer: the focus lands on it when the panel opens.
  current?: boolean;
  // A checkbox row (several answers), checked or not.
  checked?: boolean | null;
  // « Valider (n) »: the row that sends the checked ones.
  strong?: boolean;
  onSelect: () => void;
};

/** The pencil line: one's own answer, in the line. */
export type PanelField = {
  kind: "text" | "number" | "money" | "date";
  placeholder: string;
  defaultValue?: string;
  // « Répondre » once something is written.
  submitLabel: string;
  // « Passer » or « Annuler » while it is empty; without, always submit.
  skipLabel?: string;
  onSubmit: (value: string) => void;
  onSkip?: () => void;
  // Said under the line, in red; the field is marked invalid.
  invalid?: boolean;
  maxLength?: number;
  // Emptied once sent (one more answer added to a list).
  clearOnSubmit?: boolean;
};

// The row's ground and its hairline (hidden around the row hovered or
// focused, as a list of Claude's question panel).
const rowBase =
  "relative flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-body-lg outline-none not-first:before:absolute not-first:before:inset-x-3 not-first:before:top-0 not-first:before:h-px not-first:before:bg-[var(--border-hairline)] focus:bg-[var(--surface-soft)] focus:before:opacity-0 hover:bg-[var(--surface-soft)] hover:before:opacity-0 max-sm:min-h-12";

export const PANEL_ITEM = "data-panel-item";

function Key({ children, on }: { children: React.ReactNode; on?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-sunken)] text-body-sm font-semibold text-[color:var(--text-secondary)] tabular-nums",
        on && "bg-[var(--selection)] text-[color:var(--text-on-dark)]",
      )}
    >
      {children}
    </span>
  );
}

export function PanelRowButton({ row, n }: { row: PanelRow; n: number }) {
  const check = row.checked !== undefined && row.checked !== null;
  return (
    <button
      type="button"
      {...{ [PANEL_ITEM]: "" }}
      data-current={row.current ? "" : undefined}
      data-n={n}
      role={check ? "checkbox" : undefined}
      aria-checked={check ? Boolean(row.checked) : undefined}
      className={cn(rowBase, "group/row cursor-pointer")}
      onClick={row.onSelect}
    >
      <Key on={check && Boolean(row.checked)}>
        {(check && row.checked) || row.strong ? (
          <IconCheck className="size-3.5" />
        ) : (
          n
        )}
      </Key>
      <span className="flex min-w-0 flex-1 flex-col break-words">
        <span className={cn(row.strong && "font-semibold")}>{row.label}</span>
        {row.sub && (
          <span className="text-caption text-[color:var(--text-tertiary)]">
            {row.sub}
          </span>
        )}
      </span>
      <IconArrowRight
        aria-hidden
        className="size-3.5 shrink-0 text-[color:var(--text-secondary)] opacity-0 group-hover/row:opacity-100 group-focus/row:opacity-100"
      />
    </button>
  );
}

/** The pencil line: a field in the line, « Passer » that becomes
 * « Répondre » once something is written; Entrée sends it. */
export function PanelFieldRow({
  field,
  id,
  errorId,
}: {
  field: PanelField;
  id: string;
  errorId: string;
}) {
  const [value, setValue] = useState(field.defaultValue ?? "");
  const written = value.trim().length > 0;
  const skip = !written && field.skipLabel && field.onSkip;
  const send = () => {
    if (skip) return field.onSkip?.();
    field.onSubmit(value);
    if (field.clearOnSubmit) setValue("");
  };
  return (
    <div
      className={cn(
        rowBase,
        "cursor-text focus-within:bg-[var(--surface-soft)] focus-within:before:opacity-0",
      )}
    >
      <Key>
        <IconPenWriting2 className="size-3.5" />
      </Key>
      {field.kind === "date" ? (
        <label
          htmlFor={id}
          className="whitespace-nowrap text-[color:var(--text-tertiary)]"
        >
          {field.placeholder}
        </label>
      ) : (
        <label htmlFor={id} className="sr-only">
          {field.placeholder}
        </label>
      )}
      <input
        id={id}
        {...{ [PANEL_ITEM]: "" }}
        type={field.kind === "date" ? "date" : "text"}
        inputMode={
          field.kind === "number" || field.kind === "money"
            ? "decimal"
            : undefined
        }
        autoComplete="off"
        enterKeyHint="send"
        placeholder={field.kind === "date" ? undefined : field.placeholder}
        value={value}
        maxLength={field.maxLength ?? 2000}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.invalid ? errorId : undefined}
        className="h-10 min-w-0 flex-1 bg-transparent text-body-lg text-foreground outline-none placeholder:text-[color:var(--text-tertiary)] aria-invalid:placeholder:text-[color:var(--error)]"
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          send();
        }}
      />
      <Button type="button" size="sm" variant="outline" onClick={send}>
        {skip ? field.skipLabel : field.submitLabel}
      </Button>
    </div>
  );
}
