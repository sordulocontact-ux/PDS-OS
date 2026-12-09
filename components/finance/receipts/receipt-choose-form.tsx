"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { SearchSelectRow } from "@/components/finance/search-select-row";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { attachProof } from "@/lib/finance/proof-gestures";
import type { SpendRef } from "@/lib/finance/proof-view";
import { financeReceipts } from "@/lib/i18n/fr/finance-receipts";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const t = financeReceipts.actions;

const spendOption = (s: SpendRef) =>
  [
    s.label,
    formatAmount(s.cents, { ht: false }),
    formatDay(s.day, { weekday: false }),
  ].join(" · ");

/**
 * « Choisir une autre dépense »: any spend still without a proof, found by
 * its label, envelope, amount or day, then « Rattacher à cette dépense ».
 * In the sheet, under the proposal.
 */
export function ReceiptChooseForm({
  proofId,
  choices,
}: {
  proofId: string;
  choices: SpendRef[];
}) {
  const [chosen, setChosen] = useState("");
  const submit = useWriteSubmit(undefined, financeReceipts.attached);
  const byId = new Map(choices.map((s) => [s.id, s]));
  return (
    <div className="flex flex-col gap-3">
      <SearchSelectRow
        id="proof-spend"
        label={t.spendLabel}
        placeholder={t.spendPlaceholder}
        options={Object.fromEntries(choices.map((s) => [s.id, spendOption(s)]))}
        value={chosen}
        onChange={setChosen}
        searchPlaceholder={t.spendSearch}
        emptyLabel={t.spendEmpty}
        badge={(id) => byId.get(id)?.envelope}
        keywords={(id) => byId.get(id)?.envelope ?? ""}
      />
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      <div>
        <Button
          type="button"
          variant="outline"
          disabled={submit.pending}
          onClick={() =>
            chosen
              ? submit.run(() => attachProof(proofId, chosen))
              : submit.setError(t.spendMissing)
          }
        >
          {t.attachChosen}
        </Button>
      </div>
    </div>
  );
}
