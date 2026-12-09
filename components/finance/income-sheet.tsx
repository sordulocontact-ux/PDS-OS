import { useState } from "react";

import { IncomeInvoicePreview } from "@/components/finance/income-invoice-preview";
import { IncomeInvoiceViewer } from "@/components/finance/income-invoice-viewer";
import {
  SheetBlock,
  SheetFactBlocks,
  SheetLine,
  SheetLines,
  type SheetFact,
} from "@/components/ui/record-sheet";
import { SheetHead } from "@/components/ui/side-sheet";
import { Button } from "@/components/ui/button";
import { DueDate } from "@/components/ui/due-date";
import { RowActions } from "@/components/ui/row-actions";
import type { RowAction } from "@/components/ui/row-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  awaitedOn,
  daysLate,
  htCents,
  incomeState,
  lastReminder,
  receivedCents,
  remainingCents,
  type Income,
} from "@/lib/finance/money-in";
import { financeSheet } from "@/lib/i18n/fr/finance-home";
import { treasury } from "@/lib/i18n/fr/treasury";
import { columnIcons } from "@/lib/ui/column-icons";
import { incomeStateTone } from "@/lib/ui/state-tones";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const t = financeSheet.income;
const amount = (cents: number) => formatAmount(cents, { ht: false });

/** Money in (an expected income, a client invoice) in Finance's side sheet
 * (lot 3): its amount, its gestures, then its facts in blocks: the money
 * (what is left, what is late), the invoice, the follow-up of a late one
 * (Ibé's ticket, « Relances »), then what came in and was noted. */
export function IncomeSheet({
  income,
  target,
  today,
  actions,
}: {
  income: Income;
  target: string;
  today: string;
  actions: RowAction[];
}) {
  const [viewing, setViewing] = useState(false);
  const state = incomeState(income, today);
  const late = state === "late" ? daysLate(income, today) : 0;
  const last = lastReminder(income);
  const events = [
    ...income.receipts.map((r) => ({
      key: r.id,
      day: r.receivedOn,
      text: t.receipt(amount(r.cents)),
    })),
    ...income.reminders.map((r) => ({
      key: r.id,
      day: r.remindedOn,
      text: t.reminder,
    })),
  ].sort((a, b) => b.day.localeCompare(a.day));
  // One black gesture by state: send it, else record what came in.
  const primary =
    actions.find((a) => a.key === "sent") ??
    actions.find((a) => a.key === "receive");
  const rest = actions.filter((a) => a !== primary);

  const invoiceFile = income.file?.url ? income.file : null;
  const money = {
    title: t.blocks.money,
    lines: [
      { icon: "link", label: t.target, value: target },
      {
        icon: "date",
        label: t.due,
        value: (
          <DueDate
            dueOn={awaitedOn(income)}
            awaited={state !== "cancelled" && remainingCents(income) > 0}
            today={today}
            showDate
            fallback={formatDay(awaitedOn(income))}
          />
        ),
      },
      {
        icon: "amount",
        label: t.received,
        value: amount(receivedCents(income)),
      },
      { icon: "amount", label: t.left, value: amount(remainingCents(income)) },
      late ? { icon: "status", label: t.late, value: t.lateDays(late) } : null,
    ] satisfies (SheetFact | null)[],
  };
  const invoiceLines: (SheetFact | null)[] = [
    income.invoiceNumber
      ? { icon: "file", label: t.invoice, value: income.invoiceNumber }
      : null,
    income.invoicedOn
      ? {
          icon: "date",
          label: t.invoicedOn,
          value: formatDay(income.invoicedOn),
        }
      : null,
    income.sentOn
      ? { icon: "date", label: t.sentOn, value: formatDay(income.sentOn) }
      : null,
  ];
  const shownInvoiceLines = invoiceLines.filter(
    (line): line is SheetFact => line !== null,
  );
  const invoice = { title: t.blocks.invoice, lines: invoiceLines };
  const followUp = {
    title: t.blocks.followUp,
    lines: [
      last
        ? {
            icon: "date",
            label: t.lastReminder,
            value: formatDay(last.remindedOn),
          }
        : null,
      income.nextAction
        ? {
            icon: "next",
            label: t.nextAction,
            value: [
              income.nextAction,
              income.nextActionOn && formatDay(income.nextActionOn),
            ]
              .filter(Boolean)
              .join(" · "),
          }
        : null,
      income.note ? { icon: "note", label: t.note, value: income.note } : null,
    ] satisfies (SheetFact | null)[],
  };

  return (
    <>
      <SheetHead
        eyebrow={[treasury.kinds[income.kind], income.payer]
          .filter(Boolean)
          .join(" · ")}
        amount={amount(income.cents)}
        caption={
          <>
            {htCents(income) !== null && (
              <span>{t.ht(amount(htCents(income) ?? 0))}</span>
            )}
            <StatusBadge tone={incomeStateTone[state]} size="sm">
              {treasury.states[state]}
            </StatusBadge>
          </>
        }
      />
      {actions.length > 0 && (
        <div
          role="group"
          aria-label={financeSheet.actions}
          className="flex flex-wrap items-center gap-2"
        >
          {primary && (
            <Button onClick={primary.onSelect}>
              <primary.icon aria-hidden data-icon="inline-start" />
              {primary.label}
            </Button>
          )}
          <RowActions
            label={treasury.incomes.rowActions(income.label)}
            size="icon-lg"
            actions={rest}
          />
        </div>
      )}
      {invoiceFile ? (
        <>
          <SheetFactBlocks blocks={[money]} />
          {/* « La facture », its first page under its facts: a click opens
              it large (IncomeInvoiceViewer). */}
          <SheetBlock title={t.blocks.invoice}>
            <SheetLines>
              {shownInvoiceLines.map(({ icon, label, value }) => (
                <SheetLine key={label} icon={columnIcons[icon]} label={label}>
                  {value}
                </SheetLine>
              ))}
              <IncomeInvoicePreview
                file={invoiceFile}
                onOpen={() => setViewing(true)}
              />
            </SheetLines>
          </SheetBlock>
          <SheetFactBlocks blocks={[followUp]} />
          {viewing && (
            <IncomeInvoiceViewer
              income={income}
              onClose={() => setViewing(false)}
            />
          )}
        </>
      ) : (
        <SheetFactBlocks blocks={[money, invoice, followUp]} />
      )}
      {events.length > 0 && (
        <SheetBlock title={t.activity}>
          <ol className="flex flex-col gap-2 text-caption">
            {events.map((e) => (
              <li key={e.key} className="flex justify-between gap-3">
                <span>{e.text}</span>
                <span className="text-[color:var(--text-tertiary)] tabular-nums">
                  {formatDay(e.day)}
                </span>
              </li>
            ))}
          </ol>
        </SheetBlock>
      )}
    </>
  );
}
