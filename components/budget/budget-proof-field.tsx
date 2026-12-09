"use client";

import { IconPaperclip } from "nucleo-sharp-essential";

import { buttonVariants } from "@/components/ui/button";
import { FormRow } from "@/components/ui/form-row";
import { useFileDrop } from "@/components/ui/use-file-drop";
import type { BudgetLine, BudgetTarget } from "@/lib/budget/types";
import { budget } from "@/lib/i18n/fr/budget";
import { core } from "@/lib/i18n/fr/core";
import { cn } from "@/lib/utils";

const fr = { budget, core };

// A photo of the ticket or a PDF: what a phone's picker offers at once.
const PROOF_ACCEPT = "image/*,application/pdf";

/**
 * The proof of a spend (BUD 1), never required: its row as in the spend's
 * sheet (30/11/2026), « Pas encore » or the file's name, and « Joindre le
 * justificatif » (« Remplacer » once there is one); a file dropped on the
 * row is taken too. The one already kept is a link until another is
 * chosen.
 */
export function BudgetProofField({
  target,
  line,
  file,
  error,
  onFile,
}: {
  // Where it is kept says the hint; none chosen yet in a quick entry.
  target: BudgetTarget | null;
  line: BudgetLine | null;
  file: File | null;
  error?: string | null;
  onFile: (file: File) => void;
}) {
  const t = fr.budget.form;
  const kept = !file && line?.attachment;
  const { dragging, handlers } = useFileDrop({
    onFiles: (files) => files[0] && onFile(files[0]),
  });
  const errorId = "budget-proof-error";
  return (
    <FormRow
      label={t.attachmentRow}
      hint={target?.kind === "artist" ? t.attachmentHintArtist : undefined}
      error={error}
      errorId={errorId}
    >
      <div
        {...handlers}
        data-dragging={dragging || undefined}
        className="flex min-w-0 flex-wrap items-center gap-2 rounded-md transition-colors data-dragging:bg-muted"
      >
        {file ? (
          <span className="min-w-0 truncate text-sm">{file.name}</span>
        ) : kept ? (
          kept.url ? (
            <a
              href={kept.url}
              className="min-w-0 truncate text-sm underline underline-offset-4"
            >
              {kept.name}
            </a>
          ) : (
            <span className="min-w-0 truncate text-sm">{kept.name}</span>
          )
        ) : (
          <span className="text-sm text-[color:var(--text-secondary)]">
            {t.attachmentNone}
          </span>
        )}
        <label
          htmlFor="budget-proof"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--focus-ring)]",
          )}
        >
          <IconPaperclip aria-hidden />
          {file || kept ? fr.core.filePick.replace : t.attachmentJoin}
          <input
            id="budget-proof"
            type="file"
            accept={PROOF_ACCEPT}
            aria-describedby={error ? errorId : undefined}
            className="sr-only"
            onChange={(event) => {
              const chosen = event.target.files?.[0];
              event.target.value = "";
              if (chosen) onFile(chosen);
            }}
          />
        </label>
      </div>
    </FormRow>
  );
}
