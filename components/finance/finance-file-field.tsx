"use client";

import { IconPaperclip } from "nucleo-sharp-essential";

import { buttonVariants, Button } from "@/components/ui/button";
import { FieldFrame } from "@/components/ui/form-layout";
import { useFileDrop } from "@/components/ui/use-file-drop";
import { FINANCE_FILE_ACCEPT } from "@/lib/finance/file-rules";
import type { FinanceFile } from "@/lib/finance/money-in";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { cn } from "@/lib/utils";

const fr = { clientInvoices };

/**
 * The PDF of an invoice or a credit note, in its row as the sheet says it
 * (30/11/2026): « Pas encore » and « Joindre la facture », or the file's
 * name and « Remplacer »; a file dropped on the row is taken too. The one
 * kept is a link, removable, until another is chosen.
 */
export function FinanceFileField({
  id,
  label,
  joinLabel,
  kept,
  file,
  error,
  onFile,
  onRemoveKept,
}: {
  id: string;
  label: string;
  // « Joindre la facture » by default.
  joinLabel?: string;
  kept: FinanceFile | null;
  file: File | null;
  error?: string | null;
  onFile: (file: File) => void;
  onRemoveKept?: () => void;
}) {
  const t = fr.clientInvoices.fields;
  const { dragging, handlers } = useFileDrop({
    onFiles: (files) => files[0] && onFile(files[0]),
  });
  const shownKept = !file && kept;
  const errorId = `${id}-error`;
  return (
    <FieldFrame label={label} htmlFor={id} error={error} errorId={errorId}>
      <div
        {...handlers}
        data-dragging={dragging || undefined}
        className="flex min-w-0 flex-wrap items-center gap-2 rounded-md transition-colors data-dragging:bg-muted"
      >
        {file ? (
          <span className="min-w-0 truncate text-sm">{file.name}</span>
        ) : shownKept ? (
          shownKept.url ? (
            <a
              href={shownKept.url}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 truncate text-sm underline underline-offset-4"
            >
              {shownKept.name}
            </a>
          ) : (
            <span className="min-w-0 truncate text-sm">{shownKept.name}</span>
          )
        ) : (
          <span className="text-sm text-[color:var(--text-secondary)]">
            {t.fileNone}
          </span>
        )}
        <label
          htmlFor={id}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--focus-ring)]",
          )}
        >
          <IconPaperclip aria-hidden />
          {file || shownKept ? t.fileReplace : (joinLabel ?? t.fileJoin)}
          <input
            id={id}
            type="file"
            accept={FINANCE_FILE_ACCEPT}
            aria-describedby={error ? errorId : undefined}
            className="sr-only"
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              event.target.value = "";
              if (chosen) onFile(chosen);
            }}
          />
        </label>
        {shownKept && onRemoveKept && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRemoveKept}
          >
            {t.removeFile}
          </Button>
        )}
      </div>
    </FieldFrame>
  );
}
