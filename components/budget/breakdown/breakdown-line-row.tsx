"use client";

import {
  IconPaperclip,
  IconPenWriting2,
  IconTrash,
  IconTriangleWarning,
} from "nucleo-sharp-essential";

import { BreakdownAmount } from "@/components/budget/breakdown/breakdown-amount";
import { PaymentStateMenu } from "@/components/budget/breakdown/payment-state-menu";
import { OptionSelect } from "@/components/framing/option-select";
import {
  DataTableActionsCell,
  DataTableCell,
  DataTableRow,
} from "@/components/ui/data-table";
import { IconAction } from "@/components/ui/icon-action";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { lineTtc, paymentStateOf } from "@/lib/budget/breakdown";
import { changeLine, fileLine } from "@/lib/budget/breakdown-actions";
import { lacksProof, type BudgetLine } from "@/lib/budget/types";
import { budget } from "@/lib/i18n/fr/budget";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { formatAmount } from "@/lib/utils/money";

const fr = { budget, budgetBreakdown };

export type BreakdownRights = {
  // Names, details and amounts, categories: the owner, unless the direction
  // is reading it.
  cut: boolean;
  // A payment does not wait for the direction's answer.
  state: boolean;
};

/**
 * One line, written in place as in Ibé's sheet: its name, its detail, its
 * state, its amount incl. tax. « ⋯ » opens the whole spend (HT, TVA,
 * fournisseur, justificatif). A line that follows an invoice keeps the
 * invoice's amount and state.
 */
export function BreakdownLineRow({
  projectId,
  line,
  loose,
  categories,
  rights,
  onOpen,
  onRemove,
}: {
  projectId: string;
  line: BudgetLine;
  // In no category: its detail is the choice of one.
  loose: boolean;
  categories: { id: string; name: string }[];
  rights: BreakdownRights;
  onOpen: (line: BudgetLine) => void;
  onRemove: (line: BudgetLine) => void;
}) {
  const t = fr.budgetBreakdown;
  const filing = useWriteSubmit(undefined, "");
  const amount = formatAmount(lineTtc(line), { ht: false });
  const locked = line.invoiceId !== null;
  const proof = line.attachment?.url;
  const actions: RowAction[] = [
    ...(rights.cut
      ? [
          {
            key: "open",
            label: t.line.open,
            icon: IconPenWriting2,
            onSelect: () => onOpen(line),
          },
        ]
      : []),
    ...(proof
      ? [
          {
            key: "proof",
            label: t.line.proof,
            icon: IconPaperclip,
            href: proof,
          },
        ]
      : []),
    ...(rights.cut && !locked
      ? [
          {
            key: "remove",
            label: t.line.remove,
            icon: IconTrash,
            onSelect: () => onRemove(line),
          },
        ]
      : []),
  ];
  // Its icon alone: on every paid line, the words covered the table (the
  // parcours of 01/01/2027). It opens the spend, where the proof is joined.
  const noProof =
    lacksProof(line) &&
    (rights.cut ? (
      <span className="shrink-0 [&_button]:text-[color:var(--tone-warning-fg)]">
        <IconAction
          variant="ghost"
          size="icon-sm"
          label={fr.budget.noProof}
          icon={IconTriangleWarning}
          onClick={() => onOpen(line)}
        />
      </span>
    ) : (
      <IconTriangleWarning
        role="img"
        aria-label={fr.budget.noProof}
        className="size-4 shrink-0 text-[color:var(--tone-warning-fg)]"
      />
    ));
  return (
    <DataTableRow>
      <DataTableCell fill className={rights.cut ? "py-1 pl-2!" : undefined}>
        <span className="flex min-w-0 items-center gap-2">
          {rights.cut ? (
            <SavedInput
              cell
              id={`bd-label-${line.id}`}
              label={t.line.name}
              value={line.label}
              maxLength={200}
              doneMessage=""
              onSave={(value) =>
                changeLine(projectId, line.id, { field: "label", value })
              }
            />
          ) : (
            <span className="truncate">{line.label}</span>
          )}
          {noProof}
        </span>
      </DataTableCell>
      <DataTableCell
        fill
        hideBelow="lg"
        sort=""
        className={rights.cut ? "py-1" : undefined}
      >
        {loose && rights.cut && categories.length > 0 ? (
          <OptionSelect
            id={`bd-file-${line.id}`}
            label={t.fileIn}
            options={{
              "": t.fileIn,
              ...Object.fromEntries(categories.map((c) => [c.id, c.name])),
            }}
            value=""
            disabled={filing.pending}
            onChange={(partId) =>
              partId && filing.run(() => fileLine(projectId, line.id, partId))
            }
          />
        ) : rights.cut ? (
          <SavedInput
            cell
            id={`bd-note-${line.id}`}
            label={t.line.detail(line.label)}
            value={line.note ?? ""}
            placeholder={line.supplierName ?? undefined}
            maxLength={1000}
            doneMessage=""
            className="text-[color:var(--text-secondary)]"
            onSave={(value) =>
              changeLine(projectId, line.id, { field: "note", value })
            }
          />
        ) : (
          <span className="block truncate text-[color:var(--text-secondary)]">
            {line.note ?? line.supplierName}
          </span>
        )}
      </DataTableCell>
      <DataTableCell hideBelow="sm" sort="" className="w-52 py-1">
        <PaymentStateMenu
          state={paymentStateOf(line.status)}
          label={t.stateOf(line.label)}
          onChange={
            rights.state && !locked
              ? (value) =>
                  changeLine(projectId, line.id, { field: "state", value })
              : undefined
          }
        />
      </DataTableCell>
      <DataTableCell align="end" className="w-36 py-1">
        <BreakdownAmount status={line.status}>
          {rights.cut && !locked ? (
            <SavedInput
              cell
              id={`bd-amount-${line.id}`}
              label={t.line.amount(line.label)}
              value={amount}
              inputMode="decimal"
              doneMessage=""
              onSave={(value) =>
                changeLine(projectId, line.id, { field: "amount", value })
              }
            />
          ) : (
            <span className="flex h-9 items-center justify-end px-2">
              {amount}
            </span>
          )}
        </BreakdownAmount>
      </DataTableCell>
      <DataTableActionsCell>
        <RowActions
          label={t.line.actions(line.label)}
          actions={actions}
          reveal
        />
      </DataTableActionsCell>
    </DataTableRow>
  );
}
