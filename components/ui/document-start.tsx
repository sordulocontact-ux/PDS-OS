"use client";

import { IconFile, IconLoader, type IconProps } from "nucleo-sharp-essential";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { FileDropZone } from "@/components/ui/file-drop-zone";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const t = dialogs.document;

/** The loader, turning: the zone's icon while the document is read. */
function Spinner(props: IconProps) {
  return <IconLoader {...props} className="size-6 animate-spin" />;
}

/**
 * The start of a form that begins with its document (« déposer d'abord »,
 * docs/DESIGN.md § 3): a `FileDropZone`, and under it « Saisir sans … » for
 * whoever has no file, which calls `onSkip`. While `reading` the zone keeps
 * its place and says so (`readingLabel`, a turning wheel) and cannot be used
 * twice; `error` says why the file could not be taken. The caller keeps the
 * file and reads it (`onFile`), then shows `DocumentSplit`.
 *
 * « Saisir sans … » is an `outline` button, not a bare text one: the
 * secondary gesture of a screen is in outline, and `ghost` is only for a
 * third level beside an outline one (docs/DESIGN.md, « Bouton secondaire »).
 */
export function DocumentStart({
  label,
  hint,
  accept,
  icon = IconFile,
  skipLabel,
  onSkip,
  onFile,
  reading = false,
  readingLabel = t.reading,
  error,
}: {
  label: string;
  hint?: React.ReactNode;
  accept?: string;
  icon?: React.ComponentType<IconProps>;
  // « Saisir sans facture »; without it, no way around the document.
  skipLabel?: string;
  onSkip?: () => void;
  onFile: (file: File) => void;
  reading?: boolean;
  readingLabel?: string;
  error?: string | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      <FileDropZone
        label={reading ? readingLabel : label}
        hint={hint}
        accept={accept}
        icon={reading ? Spinner : icon}
        disabled={reading}
        onFiles={([file]) => {
          if (file) onFile(file);
        }}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      {skipLabel && onSkip && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-center"
          disabled={reading}
          onClick={onSkip}
        >
          {skipLabel}
        </Button>
      )}
    </div>
  );
}
