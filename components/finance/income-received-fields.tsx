"use client";

import { Field } from "@/components/auth/field";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { treasury } from "@/lib/i18n/fr/treasury";
import { todayInParis } from "@/lib/insights/dates";

const fr = { treasury };

/**
 * « Déjà reçue » on a new income (Ibé, 30/11/2026: a cachet already paid):
 * ticked, « Reçue le » asks the day the whole amount came in, and the income
 * is entered with its receipt in one gesture (`saveIncome`). The day defaults
 * to the awaited one, or today when that one is still to come.
 */
export function IncomeReceivedFields({
  received,
  receivedOn,
  expectedOn,
  error,
  onReceived,
  onReceivedOn,
}: {
  received: boolean;
  receivedOn: string;
  expectedOn: string;
  error: string | undefined;
  onReceived: (received: boolean) => void;
  onReceivedOn: (day: string) => void;
}) {
  const t = fr.treasury.incomeForm;
  return (
    <>
      <CheckboxField
        name="income-received"
        label={t.received}
        checked={received}
        onChange={(next) => {
          onReceived(next);
          if (next && !receivedOn) {
            const today = todayInParis();
            onReceivedOn(
              expectedOn && expectedOn <= today ? expectedOn : today,
            );
          }
        }}
      />
      {received && (
        <Field
          name="income-received-on"
          type="date"
          label={t.receivedOn}
          required
          value={receivedOn}
          error={error}
          onChange={(e) => onReceivedOn(e.target.value)}
        />
      )}
    </>
  );
}
