"use client";

import { useRef, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import {
  DataTableActionsCell,
  DataTableCell,
  DataTableRow,
} from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { cellInputClass } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { addLine } from "@/lib/budget/breakdown-actions";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { cn } from "@/lib/utils";

const fr = { budgetBreakdown };

/**
 * The empty line at the foot of a category: type a name, Entrée, an amount,
 * Entrée, and the next one is ready. Saved too when the line is left with a
 * name; an amount without a name asks for it then, never before.
 */
export function BreakdownNewLine({
  projectId,
  partId,
  category,
}: {
  projectId: string;
  partId: string | null;
  category: string;
}) {
  const t = fr.budgetBreakdown;
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [missing, setMissing] = useState(false);
  const labelRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const { error, setError, run } = useWriteSubmit(undefined, "");

  const save = () => {
    if (!label.trim()) return setMissing(amount.trim() !== "");
    setMissing(false);
    // Emptied at once: the next line is typed while this one is saved. A
    // refusal gives back what was typed, unless the next one has begun.
    setLabel("");
    setAmount("");
    run(async () => {
      const result = await addLine(projectId, { partId, label, amount });
      if (!result.ok) {
        setLabel((typed) => typed || label);
        setAmount((typed) => typed || amount);
      }
      return result;
    });
  };
  // Left for another place than its own other field.
  const leave = (event: React.FocusEvent) => {
    const next = event.relatedTarget;
    if (next !== labelRef.current && next !== amountRef.current) save();
  };
  const onKey = (event: React.KeyboardEvent, last: boolean) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    if (!last) return amountRef.current?.focus();
    save();
    labelRef.current?.focus();
  };
  const errorId = `bd-new-${partId}-error`;
  const refusal = missing ? t.errors.name : (error ?? undefined);

  return (
    <DataTableRow pinned>
      <DataTableCell fill className="py-1 pl-2!">
        <div className="flex min-w-0 flex-col gap-1">
          <Input
            ref={labelRef}
            id={`bd-label-new-${partId}`}
            aria-label={t.line.newLabel(category)}
            aria-invalid={refusal ? true : undefined}
            aria-describedby={refusal ? errorId : undefined}
            placeholder={t.line.add}
            autoComplete="off"
            maxLength={200}
            value={label}
            className={cellInputClass}
            onChange={(e) => {
              setLabel(e.target.value);
              setMissing(false);
              setError(null);
            }}
            onBlur={leave}
            onKeyDown={(e) => onKey(e, false)}
          />
          <FieldError id={errorId}>{refusal}</FieldError>
        </div>
      </DataTableCell>
      <DataTableCell fill hideBelow="lg">
        {null}
      </DataTableCell>
      <DataTableCell hideBelow="sm" className="w-52">
        {null}
      </DataTableCell>
      <DataTableCell align="end" className="w-36 py-1">
        <Input
          ref={amountRef}
          id={`bd-amount-new-${partId}`}
          aria-label={t.line.newAmountLabel(category)}
          // The unit only once there is a line to price: an empty budget
          // is not a column of « € ».
          placeholder={label ? t.line.newAmount : undefined}
          autoComplete="off"
          inputMode="decimal"
          value={amount}
          className={cn(cellInputClass, "text-right tabular-nums")}
          onChange={(e) => {
            setAmount(e.target.value);
            setError(null);
          }}
          onBlur={leave}
          onKeyDown={(e) => onKey(e, true)}
        />
      </DataTableCell>
      <DataTableActionsCell>{null}</DataTableActionsCell>
    </DataTableRow>
  );
}
