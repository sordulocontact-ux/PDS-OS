"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { TextareaField } from "@/components/auth/textarea-field";
import { ChipChoice } from "@/components/ui/chip-choice";
import { termInputs } from "@/lib/deals/term-input";
import type { TermFormat, TermValue } from "@/lib/deals/terms";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { deals };

/**
 * The value of a term in its format (BIZ 3), prefilled: free words, a share,
 * an advance or a fee, an amount, yes or no with a detail (asked with the
 * term's own label), a term added (its words). A split has its own fields
 * (TermSplitFields). Names read back by lib/deals/term-input.ts.
 */
export function TermValueFields({
  id,
  format,
  value,
  label,
  error,
}: {
  id: string;
  format: TermFormat;
  value: TermValue | null;
  // The term's label: the question of a yes or no (« Exclusivité »,
  // « Paid media et whitelisting »).
  label: string;
  error?: string;
}) {
  const t = fr.deals.terms;
  const start = termInputs(format, value);
  const [mode, setMode] = useState<"advance" | "fee">(
    start.mode === "fee" ? "fee" : "advance",
  );
  const [yes, setYes] = useState<"yes" | "no" | null>(
    start.yesno === "yes" || start.yesno === "no" ? start.yesno : null,
  );

  return (
    <div data-term-value className="flex flex-col gap-1">
      {(format === "text" || format === "custom") && (
        <TextareaField
          id={`${id}-text`}
          name="text"
          label={t.fields.text}
          required
          rows={3}
          maxLength={1000}
          defaultValue={start.text}
          error={error}
        />
      )}
      {format === "percent" && (
        <Field
          id={`${id}-percent`}
          name="percent"
          label={t.fields.percent}
          required
          inputMode="decimal"
          suffix="%"
          defaultValue={start.percent}
          error={error}
        />
      )}
      {format === "money" && (
        <>
          <ChipChoice
            name="mode"
            legend={t.fields.mode}
            required
            options={(["advance", "fee"] as const).map((v) => ({
              value: v,
              label: t.moneyModes[v],
            }))}
            value={mode}
            onChange={(v) => v && setMode(v)}
          />
          <Field
            id={`${id}-amount`}
            name="amount"
            label={t.fields.amount}
            required
            inputMode="decimal"
            suffix="€"
            defaultValue={start.amount}
            error={error}
          />
        </>
      )}
      {format === "amount" && (
        <Field
          id={`${id}-amount`}
          name="amount"
          label={t.fields.amount}
          required
          inputMode="decimal"
          suffix="€"
          defaultValue={start.amount}
          error={error}
        />
      )}
      {format === "yesno" && (
        <>
          <ChipChoice
            name="yesno"
            legend={label}
            required
            options={[
              { value: "yes" as const, label: t.yes },
              { value: "no" as const, label: t.no },
            ]}
            value={yes}
            onChange={setYes}
            error={error}
          />
          <Field
            id={`${id}-detail`}
            name="detail"
            label={t.fields.detail}
            maxLength={1000}
            defaultValue={start.detail}
          />
        </>
      )}
    </div>
  );
}
