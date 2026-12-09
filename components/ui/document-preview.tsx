"use client";

import { IconFile } from "nucleo-sharp-essential";

import { useObjectUrl } from "@/components/ui/use-object-url";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { cn } from "@/lib/utils";

const t = dialogs.document;

/** What a document is shown as: the browser's reader, an image, or its
 * name. Decided from the type, else from the name's extension. */
function documentKind(mime: string, name: string): "pdf" | "image" | "other" {
  if (mime === "application/pdf" || /\.pdf$/i.test(name)) return "pdf";
  if (mime.startsWith("image/")) return "image";
  return "other";
}

/**
 * A document on screen, read beside its form (« mettre le contrat à côté de
 * toutes les infos », Sacha 26/11/2026, docs/DESIGN.md § 3): a PDF in the
 * browser's own reader, an image whole (`object-contain`), anything else as
 * a card with the file's name, or `fallback` (a Word contract as its text).
 * From a `File` just chosen (a local URL, revoked with it) or from an `url`
 * already made (a signed link: give its `mime`). It fills the height its
 * parent gives it: `className` sets that height or a minimum.
 */
export function DocumentPreview({
  file,
  url,
  mime,
  name,
  title,
  fallback,
  className,
}: {
  // One of the two.
  file?: File | null;
  url?: string | null;
  // The type and name of an `url` (a `file` brings its own).
  mime?: string;
  name?: string;
  // Accessible name of the frame or image.
  title?: string;
  // What an unreadable kind shows, in place of the file's name.
  fallback?: React.ReactNode;
  className?: string;
}) {
  const kind = documentKind(file?.type ?? mime ?? "", file?.name ?? name ?? "");
  const shown = file?.name ?? name ?? "";
  const objectUrl = useObjectUrl(file && kind !== "other" ? file : null);
  const src = objectUrl ?? url ?? null;
  const label = title ?? t.preview(shown);

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface-sunken)]",
        className,
      )}
    >
      {kind === "pdf" && src ? (
        <iframe
          src={`${src}#view=FitH&navpanes=0`}
          title={label}
          className="size-full border-0"
        />
      ) : kind === "image" && src ? (
        // A local or signed link to a private file: next/image would not
        // proxy it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={label} className="size-full object-contain" />
      ) : (
        (fallback ?? (
          <div className="m-auto flex max-w-xs flex-col items-center gap-2 p-6 text-center">
            <IconFile aria-hidden className="size-6 text-muted-foreground" />
            {shown && <p className="text-sm break-all">{shown}</p>}
            <p className="text-sm text-muted-foreground">{t.unavailable}</p>
          </div>
        ))
      )}
    </div>
  );
}
