"use client";

import { IconMoneyBillCoin } from "nucleo-sharp-essential";
import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { DocumentCard } from "@/components/ui/document-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { budget } from "@/lib/i18n/fr/budget";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { agreeRate } from "@/lib/master-workflow/round-actions";
import type { RoundRate } from "@/lib/master-workflow/round-step";
import { parseEurosToCents } from "@/lib/projects/schemas";
import { budgetStatusTone } from "@/lib/ui/state-tones";
import { formatAmount } from "@/lib/utils/money";

const fr = { budget, masterRound };

const t = fr.masterRound.rate;

const settled = (r: RoundRate) =>
  r.status !== null && r.status !== "planned" && r.status !== "proposed";

/**
 * « Tarif convenu »: one document card per rate of the round. Until the line
 * is committed, the owner notes the amount agreed with the engineer by word
 * of mouth or message (Ibé, 21/12/2026), pre-filled with the line's or the
 * Brief's; then the amount and its state. Never blocks the step.
 */
export function RateBlock({
  projectId,
  engineer,
  rates,
  canEdit,
}: {
  projectId: string;
  engineer: string;
  rates: RoundRate[];
  canEdit: boolean;
}) {
  // Nothing to read for who cannot write and has no line.
  const shown = rates.filter((r) => canEdit || r.amountCents !== null);
  if (shown.length === 0) return null;
  return (
    <section className="flex flex-col gap-2" aria-label={t.title}>
      {shown.map((r) => (
        <DocumentCard
          key={r.stage}
          name={`${t.title} · ${t.line(r.stage, engineer)}`}
          icon={IconMoneyBillCoin}
          action={
            r.status && (
              <StatusBadge tone={budgetStatusTone[r.status] ?? "neutral"}>
                {fr.budget.statuses[r.status]}
              </StatusBadge>
            )
          }
        >
          <div className="p-3.5 modern:p-4">
            {canEdit && !settled(r) ? (
              <RateForm projectId={projectId} rate={r} />
            ) : (
              <b className="text-[length:var(--type-body-lg)] leading-[var(--type-body-lg-lh)] font-semibold tabular-nums">
                {formatAmount(r.amountCents ?? 0)}
              </b>
            )}
          </div>
        </DocumentCard>
      ))}
    </section>
  );
}

function RateForm({ projectId, rate }: { projectId: string; rate: RoundRate }) {
  const known = rate.amountCents ?? rate.briefCents;
  const [amount, setAmount] = useState(
    known === null ? "" : String(known / 100).replace(".", ","),
  );
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(undefined, t.noted);
  const cents = parseEurosToCents(amount);
  const invalid = !cents || cents > 100_000_000;
  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (invalid) return;
        submit.run(() => agreeRate(projectId, rate.stage, cents));
      }}
    >
      <Field
        name={`rate-${rate.stage}`}
        label={t.amount(rate.stage)}
        required
        inputMode="decimal"
        value={amount}
        error={tried && invalid ? t.errors.amount : undefined}
        onChange={(e) => setAmount(e.target.value)}
      />
      <FormMessage kind="error">{submit.error}</FormMessage>
      <Button
        type="submit"
        size="sm"
        className="self-start"
        disabled={submit.pending}
        aria-busy={submit.pending || undefined}
      >
        {t.submit}
      </Button>
    </form>
  );
}
