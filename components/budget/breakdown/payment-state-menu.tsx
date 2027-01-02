"use client";

import { IconCheck, IconChevronDown } from "nucleo-sharp-essential";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/ui/status-badge";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  PAYMENT_STATES,
  paymentTone,
  type PaymentState,
} from "@/lib/budget/breakdown";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { budgetBreakdown };

/** A line's state, changed from its pill: planned, awaiting its payment,
 * paid. Without `onChange` (a reader, a line that follows an invoice) the
 * pill alone. */
export function PaymentStateMenu({
  state,
  label,
  onChange,
}: {
  state: PaymentState;
  label: string;
  onChange?: (state: PaymentState) => Promise<WriteResult>;
}) {
  const t = fr.budgetBreakdown.states;
  const { pending, error, run } = useWriteSubmit(undefined, "");
  const badge = (
    <StatusBadge tone={paymentTone[state]} size="sm">
      {t[state]}
      {onChange && <IconChevronDown aria-hidden className="size-3" />}
    </StatusBadge>
  );
  if (!onChange) return badge;
  return (
    <div className="flex flex-col items-start gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="-ml-1 rounded-pill px-1"
              aria-label={`${label} : ${t[state]}`}
              disabled={pending}
            />
          }
        >
          {badge}
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {PAYMENT_STATES.map((option) => (
            <DropdownMenuItem
              key={option}
              onClick={() => option !== state && run(() => onChange(option))}
            >
              <StatusBadge tone={paymentTone[option]} size="sm">
                {t[option]}
              </StatusBadge>
              {option === state && (
                <IconCheck aria-hidden className="ml-auto size-4" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {error && (
        <span role="alert" className="text-caption text-error">
          {error}
        </span>
      )}
    </div>
  );
}
