"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FilePickField } from "@/components/ui/file-pick-field";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { importBudgetLines } from "@/lib/finance/budget-actions";
import {
  importRowsInput,
  parseBudgetImport,
  type ImportRow,
} from "@/lib/finance/budget-import";
import type { EnvelopeKind } from "@/lib/finance/envelopes";
import { budget } from "@/lib/i18n/fr/budget";
import { financeBudgets } from "@/lib/i18n/fr/finance-budgets";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const fr = { budget, financeBudgets };

/**
 * « Importer des lignes » (the ticket's budget Dioo, « saisie ou import
 * ligne par ligne »): a table pasted from a spreadsheet, or a .csv, read
 * and counted before anything is written; each row a spend of the
 * envelope, its total and gaps then computed like any other. `initialText`:
 * a table already read (PO's draft); `onCancel`: when cancelling is not just
 * closing (PO's panel).
 */
export function BudgetImportForm({
  kind,
  id,
  initialText = "",
  onDone,
  onCancel = onDone,
}: {
  kind: EnvelopeKind;
  id: string;
  initialText?: string;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const t = fr.financeBudgets.importForm;
  const submit = useWriteSubmit(onDone, "");
  const [text, setText] = useState(initialText);
  const [file, setFile] = useState<File | null>(null);
  const [tried, setTried] = useState(false);
  const { rows, problems } = parseBudgetImport(text);
  const total = rows.reduce((s, r) => s + r.cents, 0);

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (rows.length === 0) return;
        submit.run(() =>
          importBudgetLines({
            kind,
            id,
            rows: importRowsInput(rows),
          }),
        );
      }}
    >
      <TextareaField
        name="import-text"
        label={t.paste}
        rows={8}
        value={text}
        error={tried && rows.length === 0 ? t.empty : undefined}
        onChange={(e) => setText(e.target.value)}
      />
      <FilePickField
        id="import-file"
        label={t.file}
        hint={t.description}
        accept=".csv,text/csv,text/plain"
        chosenLabel={(name) => name}
        file={file}
        onFile={(chosen) => {
          setFile(chosen);
          chosen
            .text()
            .then(setText)
            .catch(() => undefined);
        }}
      />
      {rows.length > 0 && (
        <FormMessage kind="info">
          {t.preview(rows.length, formatAmount(total, { ht: false }))}
        </FormMessage>
      )}
      <ImportPreview rows={rows} />
      {problems.length > 0 && (
        <FormMessage kind="error">
          {problems.map((p) => t.problem[p.problem](p.line)).join(" ")}
        </FormMessage>
      )}
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.save(rows.length)}
        pendingLabel={t.saving}
        onCancel={onCancel}
      />
    </form>
  );
}

/** The rows read, one per line, before anything is written (read only:
 * what is wrong is corrected in the table above). Scrolls when long. */
function ImportPreview({ rows }: { rows: ImportRow[] }) {
  if (rows.length === 0) return null;
  return (
    <ul className="flex max-h-60 flex-col divide-y divide-[color:var(--border-hairline)] overflow-y-auto overscroll-contain rounded-xl border bg-card">
      {rows.map((row) => {
        const detail = [
          row.family === "other"
            ? row.familyDetail
            : row.family && fr.budget.families[row.family],
          row.dueOn && formatDay(row.dueOn, { weekday: false }),
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <li
            key={row.line}
            className="flex items-start justify-between gap-3 px-3 py-2"
          >
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body-sm font-medium break-words">
                {row.label}
              </span>
              {detail && (
                <span className="text-caption break-words text-muted-foreground">
                  {detail}
                </span>
              )}
            </span>
            <span className="text-body-sm font-medium whitespace-nowrap tabular-nums">
              {formatAmount(row.cents)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
