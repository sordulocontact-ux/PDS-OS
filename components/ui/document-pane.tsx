"use client";

import { IconFile } from "nucleo-sharp-essential";

import { buttonVariants } from "@/components/ui/button";
import { DocumentPreview } from "@/components/ui/document-preview";
import { cn } from "@/lib/utils";

/**
 * The left column of « le document à gauche » (docs/DESIGN.md § 3): a bar
 * with the file's name and, when `onReplace` is given, « Remplacer » to drop
 * another one (read again by the caller), over the document itself
 * (`DocumentPreview`). One look for an invoice and a receipt alike.
 */
export function DocumentPane({
  file,
  url,
  mime,
  name,
  title,
  accept,
  replaceLabel,
  replacingLabel,
  replacing = false,
  onReplace,
}: {
  file?: File | null;
  url?: string | null;
  mime?: string;
  name?: string;
  // The document's accessible name (« Facture de l'entrée »).
  title?: string;
  accept?: string;
  replaceLabel?: string;
  // While the replacement is read.
  replacingLabel?: string;
  replacing?: boolean;
  onReplace?: (file: File) => void;
}) {
  const shown = file?.name ?? name ?? "";
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <IconFile
          aria-hidden
          className="size-4 shrink-0 text-[color:var(--text-secondary)]"
        />
        <span className="min-w-0 flex-1 truncate text-sm">{shown}</span>
        {onReplace && replaceLabel && (
          <label
            aria-disabled={replacing || undefined}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[color:var(--focus-ring)] aria-disabled:pointer-events-none aria-disabled:opacity-50",
            )}
          >
            {replacing && replacingLabel ? replacingLabel : replaceLabel}
            <input
              type="file"
              accept={accept}
              disabled={replacing}
              className="sr-only"
              onChange={(event) => {
                const chosen = event.target.files?.[0];
                event.target.value = "";
                if (chosen) onReplace(chosen);
              }}
            />
          </label>
        )}
      </div>
      <DocumentPreview
        file={file}
        url={url}
        mime={mime}
        name={name}
        title={title}
        className="min-h-[60vh] lg:min-h-0"
      />
    </div>
  );
}
