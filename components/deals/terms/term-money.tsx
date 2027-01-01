"use client";

import { Field } from "@/components/auth/field";
import type { TermControlProps } from "@/components/deals/terms/term-control";
import { useTermDraft } from "@/components/deals/terms/use-term-draft";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { TermValue } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { deals } from "@/lib/i18n/fr/deals";
import { amountInput, parseAmount } from "@/lib/utils/money";

const t = dealNegotiation;

type Mode = "none" | "advance" | "fee";
type Value = TermValue<"money" | "amount">;
type Draft = { mode: Mode | null; amount: string };

const draftOf = (value: Value | null): Draft =>
  !value
    ? { mode: null, amount: "" }
    : "mode" in value
      ? {
          // « Pas d'avance » is an advance of nothing.
          mode:
            value.mode === "advance" && value.cents === 0 ? "none" : value.mode,
          amount: value.cents ? amountInput(value.cents) : "",
        }
      : { mode: null, amount: amountInput(value.cents) };

/** An advance or a fee (« Pas d'avance | Avance | Cachet », then its amount),
 * or an amount alone (a minimum guarantee, the fee of a brand). */
export function TermMoney({
  id,
  label,
  value,
  onChange,
  onIncomplete,
  invalid,
  describedBy,
  format,
}: TermControlProps<Value> & { format: "money" | "amount" }) {
  const { draft, setDraft, send } = useTermDraft(value, draftOf);
  const give = (next: Draft) => {
    const cents = parseAmount(next.amount);
    const empty = next.amount.trim() === "";
    const written: Value | null =
      format === "amount"
        ? cents === null
          ? null
          : { cents }
        : next.mode === "none"
          ? { mode: "advance", cents: 0 }
          : next.mode && cents
            ? { mode: next.mode, cents }
            : null;
    const begun = format === "amount" ? !empty : next.mode !== null;
    const unreadable = begun && written === null;
    onIncomplete(unreadable);
    if (unreadable) return setDraft(next);
    send(next, written);
    onChange(written);
  };
  const asksAmount =
    format === "amount" || draft.mode === "advance" || draft.mode === "fee";
  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      {asksAmount && (
        <span className="w-36">
          <Field
            id={id}
            name={id}
            label={t.amount}
            hideLabel
            autoFocus={format === "money" && value === null}
            autoComplete="off"
            inputMode="decimal"
            suffix="€"
            value={draft.amount}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
            onBlur={() => draft.amount !== draftOf(value).amount && give(draft)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              e.currentTarget.blur();
            }}
          />
        </span>
      )}
      {format === "money" && (
        <SegmentedControl<Mode>
          aria-label={label}
          aria-describedby={describedBy}
          value={draft.mode}
          deselectable
          onChange={(mode) =>
            give({
              mode,
              amount: mode === "advance" || mode === "fee" ? draft.amount : "",
            })
          }
          options={[
            { value: "none", label: t.noAdvance },
            { value: "advance", label: deals.terms.moneyModes.advance },
            { value: "fee", label: deals.terms.moneyModes.fee },
          ]}
        />
      )}
    </div>
  );
}
