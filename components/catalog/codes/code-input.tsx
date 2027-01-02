"use client";

import { SavedInput } from "@/components/ui/saved-input";
import {
  codeInputId,
  formatMasterCode,
  parseMasterCode,
  type MasterCode,
} from "@/lib/catalog/master/codes";
import { saveMasterCode } from "@/lib/catalog/master/codes-actions";
import { masterPage } from "@/lib/i18n/fr/master-page";

const fr = { masterPage };

/**
 * A title's ISRC or ISWC in its field, saved alone when it is left or on
 * Entrée, in any spacing; a wrong code says its form, an ISRC already taken
 * names the title that has it. `refused`, `onEnter`, `onPaste`: a column of
 * codes (TitleCodes).
 */
export function CodeInput({
  kind,
  masterId,
  title,
  code,
  refused,
  onEnter,
  onPaste,
}: {
  kind: MasterCode;
  masterId: string;
  title: string;
  // As the database keeps it.
  code: string | null;
  refused?: { text: string; error: string };
  onEnter?: () => void;
  onPaste?: React.ClipboardEventHandler<HTMLInputElement>;
}) {
  const t = fr.masterPage.codes[kind];
  return (
    <SavedInput
      key={refused?.text}
      id={codeInputId(kind, masterId)}
      label={t.label(title)}
      value={formatMasterCode(kind, code)}
      placeholder={t.placeholder}
      maxLength={40}
      className="font-mono"
      refused={refused}
      onEnter={onEnter}
      onPaste={onPaste}
      doneMessage={t.saved}
      onSave={async (text) => {
        const parsed = parseMasterCode(kind, text);
        if (!parsed.ok) return parsed;
        return saveMasterCode({ masterId, kind, code: text });
      }}
    />
  );
}
