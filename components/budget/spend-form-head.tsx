"use client";

import { FieldError } from "@/components/auth/form-message";
import { Input } from "@/components/ui/input";
import { budget } from "@/lib/i18n/fr/budget";
import { cn } from "@/lib/utils";

const fr = { budget };

// The label and the amount, large and quiet as the sheet's: no box, a line
// under them while typed, red when missing.
const HEAD_INPUT =
  "h-auto rounded-none border-0 border-b border-transparent bg-transparent px-0 py-0.5 shadow-none focus-visible:border-[color:var(--border-strong)] focus-visible:ring-0 aria-invalid:border-error aria-invalid:ring-0 dark:bg-transparent";

/**
 * The head of a spend's form, a one-off or a recurring one (Sacha
 * 30/11/2026: creating a spend looks like opening it): what it is, then its
 * amount HT large, as the spend's sheet shows them. The facts follow in
 * rows (FormRows). `amountHint`: why the amount may not be typed (a line
 * that follows its invoice).
 */
export function SpendFormHead({
  label,
  amount,
  labelError,
  amountError,
  amountReadOnly = false,
  amountHint,
  onLabel,
  onAmount,
}: {
  label: string;
  amount: string;
  labelError?: string;
  amountError?: string;
  amountReadOnly?: boolean;
  amountHint?: string;
  onLabel: (label: string) => void;
  onAmount: (amount: string) => void;
}) {
  const t = fr.budget.form;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="label" className="sr-only">
        {t.label}
      </label>
      <Input
        id="label"
        name="label"
        aria-required
        maxLength={200}
        autoComplete="off"
        placeholder={t.labelPlaceholder}
        value={label}
        aria-invalid={labelError ? true : undefined}
        aria-describedby={labelError ? "label-error" : undefined}
        className={cn(
          HEAD_INPUT,
          "text-[length:var(--type-display-sm)] leading-[var(--type-display-sm-lh)] font-medium md:text-[length:var(--type-display-sm)]",
        )}
        onChange={(e) => onLabel(e.target.value)}
      />
      {labelError && <FieldError id="label-error">{labelError}</FieldError>}
      <div className="flex items-baseline gap-2">
        <label htmlFor="amount" className="sr-only">
          {t.amount}
        </label>
        <Input
          id="amount"
          name="amount"
          aria-required
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          readOnly={amountReadOnly}
          value={amount}
          aria-invalid={amountError ? true : undefined}
          aria-describedby={
            amountError
              ? "amount-error"
              : amountHint
                ? "amount-hint"
                : undefined
          }
          className={cn(
            HEAD_INPUT,
            "field-sizing-content w-auto min-w-[1ch] text-[length:var(--type-display-lg)] leading-[var(--type-display-lg-lh)] tabular-nums md:text-[length:var(--type-display-lg)]",
          )}
          onChange={(e) => onAmount(e.target.value)}
        />
        <span className="text-[length:var(--type-display-sm)] text-[color:var(--text-secondary)]">
          {t.amountUnit}
        </span>
      </div>
      {amountError ? (
        <FieldError id="amount-error">{amountError}</FieldError>
      ) : (
        amountHint && (
          <p
            id="amount-hint"
            className="text-caption text-[color:var(--text-secondary)]"
          >
            {amountHint}
          </p>
        )
      )}
    </div>
  );
}
