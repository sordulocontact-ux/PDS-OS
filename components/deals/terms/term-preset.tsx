"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import type { TermControlProps } from "@/components/deals/terms/term-control";
import { useTermDraft } from "@/components/deals/terms/use-term-draft";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { TermValue } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { exactShare, unitsOf } from "@/lib/legal/splits/shares";

const t = dealNegotiation;
const OTHER = "other";

type Value = TermValue<"percent" | "text">;

const typedOf = (value: Value | null) =>
  !value ? "" : "units" in value ? exactShare(value.units) : value.text;

/**
 * A term with usual answers: they are segments, « Autre » opening its own
 * field beside them, already open when the term says something else. A second
 * click on the chosen one empties the term.
 */
export function TermPreset({
  id,
  label,
  value,
  onChange,
  onIncomplete,
  invalid,
  describedBy,
  format,
  presets,
}: TermControlProps<Value> & {
  format: "percent" | "text";
  presets: readonly string[];
}) {
  const { draft, setDraft, send } = useTermDraft(value, typedOf);
  const [asked, setAsked] = useState(false);
  const other = asked || (draft !== "" && !presets.includes(draft));
  const give = (typed: string) => {
    const text = typed.trim();
    const units = unitsOf(text);
    const next: Value | null = !text
      ? null
      : format === "text"
        ? { text }
        : units !== null && units > 0
          ? { units }
          : null;
    const unreadable = text !== "" && next === null;
    onIncomplete(unreadable);
    if (unreadable) return setDraft(typed);
    send(typed, next);
    onChange(next);
  };
  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      {other && (
        <span className={format === "percent" ? "w-28" : "w-36"}>
          <Field
            id={id}
            name={id}
            label={label}
            hideLabel
            autoFocus={asked}
            autoComplete="off"
            inputMode={format === "percent" ? "decimal" : undefined}
            suffix={format === "percent" ? "%" : undefined}
            maxLength={200}
            value={draft}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => draft !== typedOf(value) && give(draft)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              e.currentTarget.blur();
            }}
          />
        </span>
      )}
      <SegmentedControl<string>
        aria-label={label}
        aria-describedby={describedBy}
        value={other ? OTHER : draft || null}
        deselectable
        onChange={(next) => {
          if (next === OTHER) {
            setAsked(true);
            return setDraft("");
          }
          setAsked(false);
          give(next ?? "");
        }}
        options={[
          ...presets.map((p) => ({
            value: p,
            label: format === "percent" ? `${p} %` : p,
          })),
          { value: OTHER, label: t.other },
        ]}
      />
    </div>
  );
}
