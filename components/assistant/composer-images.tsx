"use client";

import { IconLoader, IconXmark } from "nucleo-sharp-essential";

import { chipClass, chipRemoveClass } from "@/components/assistant/link-chips";
import type { AttachedImage } from "@/components/assistant/use-image-attachments";
import { IconFileSheet } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { assistant } from "@/lib/i18n/fr/assistant";
import { cn } from "@/lib/utils";

const fr = { assistant };

/**
 * The images and tables joined to the question, above the text in PO's
 * box: an image as a square, a table as a chip with its name; the wheel
 * while it is sent, a hairline of warning when it failed, and « Retirer »
 * on every one (a file is taken back before sending).
 */
export function ComposerImages({
  images,
  onRemove,
}: {
  images: AttachedImage[];
  onRemove: (id: string) => void;
}) {
  const t = fr.assistant.images;
  const pictures = images.filter((i) => i.kind === "image");
  const sheets = images.filter((i) => i.kind === "sheet");
  return (
    <>
      {pictures.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={t.list}>
          {pictures.map((image, index) => (
            <li
              key={image.id}
              className={cn(
                "relative size-16 overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-background",
                image.status === "failed" &&
                  "border-[color:var(--tone-warning-fg)]",
              )}
            >
              {/* An object URL of the file itself: next/image cannot read it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.preview}
                alt={t.image(index + 1)}
                className={cn(
                  "size-full object-cover",
                  image.status !== "ready" && "opacity-50",
                )}
              />
              {image.status === "uploading" && (
                <span className="absolute inset-0 grid place-items-center">
                  <IconLoader
                    aria-label={t.uploading}
                    className="size-5 animate-spin motion-reduce:animate-none"
                  />
                </span>
              )}
              <Button
                type="button"
                size="icon-xs"
                variant="outline"
                onClick={() => onRemove(image.id)}
                aria-label={t.remove(index + 1)}
                className="absolute top-1 right-1 rounded-full"
              >
                <IconXmark aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <SheetChips
        sheets={sheets.map((sheet) => ({
          key: sheet.id,
          name: sheet.name,
          status: sheet.status,
        }))}
        onRemove={onRemove}
      />
    </>
  );
}

type SheetChip = {
  key: string;
  name: string;
  status?: AttachedImage["status"];
  // A sent question's table: downloaded from its address.
  href?: string;
};

/**
 * Tables joined to a question (.xlsx, .csv): a chip each, its name after
 * the sheet icon. In the box, with « Retirer » (`onRemove`, by key); under
 * a sent question, each one downloads the file.
 */
export function SheetChips({
  sheets,
  onRemove,
  className,
}: {
  sheets: SheetChip[];
  onRemove?: (key: string) => void;
  className?: string;
}) {
  const t = fr.assistant.sheets;
  if (sheets.length === 0) return null;
  return (
    <ul aria-label={t.list} className={cn("flex flex-wrap gap-1.5", className)}>
      {sheets.map((sheet) => {
        const body = (
          <>
            {sheet.status === "uploading" ? (
              <IconLoader
                aria-label={t.uploading(sheet.name)}
                className="animate-spin text-[color:var(--text-tertiary)] motion-reduce:animate-none"
              />
            ) : (
              <IconFileSheet
                aria-hidden
                className="text-[color:var(--text-tertiary)]"
              />
            )}
            <span className="truncate">{sheet.name}</span>
          </>
        );
        return (
          <li key={sheet.key} className="max-w-full">
            {sheet.href ? (
              <a
                href={sheet.href}
                download={sheet.name}
                aria-label={t.download(sheet.name)}
                className={cn(
                  chipClass,
                  "pr-2 hover:bg-[var(--control-bg-hover)]",
                )}
              >
                {body}
              </a>
            ) : (
              <span
                className={cn(
                  chipClass,
                  !onRemove && "pr-2",
                  sheet.status === "failed" &&
                    "border-[color:var(--tone-warning-fg)]",
                )}
              >
                {body}
                {onRemove && (
                  <button
                    type="button"
                    onClick={() => onRemove(sheet.key)}
                    aria-label={t.remove(sheet.name)}
                    className={chipRemoveClass}
                  >
                    <IconXmark aria-hidden />
                  </button>
                )}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
