"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { databaseErrorMessage } from "@/lib/auth/errors";
import { routes } from "@/lib/auth/redirects";
import { catalogOrganization } from "@/lib/catalog/master/action-helpers";
import {
  MASTER_CODES,
  parseMasterCode,
  type MasterCode,
} from "@/lib/catalog/master/codes";
import { fr } from "@/lib/i18n/fr";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const UNIQUE_VIOLATION = "23505";

// The codes and the ℗ of a title, each saved alone from its field
// (01/01/2027): a write changes the column it is about and no other, so two
// fields left one after the other never erase each other. RLS decides:
// manage_catalog, a live master.

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Change = {
  isrc?: string | null;
  iswc?: string | null;
  rights_holder?: string | null;
  rights_year?: number | null;
};

async function writeMaster(
  supabase: Supabase,
  masterId: string,
  change: Change,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data, error } = await supabase
    .from("masters")
    .update(change)
    .eq("id", masterId)
    .select("id");
  if (error?.code === UNIQUE_VIOLATION && change.isrc) {
    const { data: other } = await supabase
      .from("masters")
      .select("title")
      .eq("isrc", change.isrc)
      .maybeSingle();
    return {
      ok: false,
      error: other
        ? fr.masterPage.codes.takenBy(other.title)
        : fr.catalog.masterForm.errors.isrcTaken,
    };
  }
  if (error) {
    console.error("writeMaster:", error.message);
    return { ok: false, error: databaseErrorMessage(error) };
  }
  // No row: archived meanwhile (RLS), nothing was written.
  return data?.length
    ? { ok: true }
    : { ok: false, error: fr.masterPage.archivedNote };
}

// The codes are read at the Catalogue, in the projects and their releases.
const refresh = () => revalidatePath(routes.app, "layout");

const codeSchema = z.object({
  masterId: z.uuid(),
  kind: z.enum(MASTER_CODES),
  code: z.string().max(40),
});

/** One code of a title, blank to remove it. */
export async function saveMasterCode(input: {
  masterId: string;
  kind: MasterCode;
  code: string;
}): Promise<WriteResult> {
  if (!(await catalogOrganization()))
    return { ok: false, error: fr.auth.errors.forbidden };
  const parsed = codeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: fr.masterPage.codes.failed };
  const { masterId, kind } = parsed.data;
  const code = parseMasterCode(kind, parsed.data.code);
  if (!code.ok) return code;
  const result = await writeMaster(await createClient(), masterId, {
    [kind]: code.code,
  });
  if (result.ok) refresh();
  return result;
}

const listSchema = z.object({
  kind: z.enum(MASTER_CODES),
  codes: z
    .array(z.object({ masterId: z.uuid(), code: z.string().max(200) }))
    .min(1)
    .max(200),
});

export type RefusedCode = { masterId: string; code: string; error: string };

/**
 * A pasted list of codes, one a title: each is saved on its own, the ones
 * refused come back with their reason and what was pasted (a wrong line
 * never loses the others).
 */
export async function saveMasterCodes(
  input: z.input<typeof listSchema>,
): Promise<
  | { ok: true; saved: number; refused: RefusedCode[] }
  | { ok: false; error: string }
> {
  if (!(await catalogOrganization()))
    return { ok: false, error: fr.auth.errors.forbidden };
  const parsed = listSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: fr.masterPage.codes.failed };
  const { kind, codes } = parsed.data;
  const supabase = await createClient();
  const refused: RefusedCode[] = [];
  for (const { masterId, code: text } of codes) {
    const code = parseMasterCode(kind, text);
    const result = code.ok
      ? await writeMaster(supabase, masterId, { [kind]: code.code })
      : code;
    if (!result.ok) refused.push({ masterId, code: text, error: result.error });
  }
  const saved = codes.length - refused.length;
  if (saved > 0) refresh();
  return { ok: true, saved, refused };
}

const pLineSchema = z.object({
  masterId: z.uuid(),
  holder: z.string().trim().max(200).optional(),
  year: z
    .string()
    .trim()
    .refine((y) => !y || (/^\d{4}$/.test(y) && +y >= 1900 && +y <= 2100))
    .optional(),
});

/** The holder of the ℗, its year, or both: only what is given changes,
 * blank to remove it. */
export async function savePLine(input: {
  masterId: string;
  holder?: string;
  year?: string;
}): Promise<WriteResult> {
  if (!(await catalogOrganization()))
    return { ok: false, error: fr.auth.errors.forbidden };
  const parsed = pLineSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      error: parsed.error.issues.some((i) => i.path[0] === "year")
        ? fr.masterPage.rights.errors.year
        : fr.masterPage.codes.failed,
    };
  const { masterId, holder, year } = parsed.data;
  const result = await writeMaster(await createClient(), masterId, {
    ...(holder !== undefined && { rights_holder: holder || null }),
    ...(year !== undefined && { rights_year: year ? Number(year) : null }),
  });
  if (result.ok) refresh();
  return result;
}
