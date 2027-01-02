import { normalizeIswc, formatIswc } from "@/lib/catalog/master/rules";
import { formatIsrc, ISRC_PATTERN, normalizeIsrc } from "@/lib/catalog/types";
import { catalog } from "@/lib/i18n/fr/catalog";
import { masterPage } from "@/lib/i18n/fr/master-page";

// A title's two codes: the recording's (ISRC) and the work's (ISWC), as they
// are typed on its dossier and in « ISRC et ISWC » of a collective.

const fr = { catalog, masterPage };

export const MASTER_CODES = ["isrc", "iswc"] as const;
export type MasterCode = (typeof MASTER_CODES)[number];

/** The ids of the fields, so that another block may put the cursor there. */
export const codeInputId = (kind: MasterCode, masterId: string) =>
  `code-${kind}-${masterId}`;
export const P_LINE_HOLDER_ID = "p-line-holder";

/** The code as the database keeps it, null when blank, or why it is none. */
export function parseMasterCode(
  kind: MasterCode,
  text: string,
): { ok: true; code: string | null } | { ok: false; error: string } {
  if (!text.trim()) return { ok: true, code: null };
  if (kind === "isrc") {
    const isrc = normalizeIsrc(text);
    return isrc && ISRC_PATTERN.test(isrc)
      ? { ok: true, code: isrc }
      : { ok: false, error: fr.catalog.masterForm.errors.isrcInvalid };
  }
  const iswc = normalizeIswc(text);
  return iswc
    ? { ok: true, code: iswc }
    : { ok: false, error: fr.masterPage.rights.errors.iswc };
}

/** The code as it is read, blank when there is none. */
export function formatMasterCode(kind: MasterCode, code: string | null) {
  if (!code) return "";
  return kind === "isrc" ? formatIsrc(code) : formatIswc(code);
}
