import { productionProvider } from "@/lib/i18n/fr/production-provider";
import { MAX_PRODUCTION_FILE_BYTES } from "@/lib/production/files/rules";
import {
  depositProviderVersion,
  openProviderSlot,
} from "@/lib/production/provider/public-actions";
import { createClient } from "@/lib/supabase/client";

const e = productionProvider.errors;

/**
 * A version deposited from a provider's page (PROD-028): a link, or a file
 * sent straight to a one-time path of the private bucket, then recorded —
 * numbered and submitted by the database, the label notified.
 */
export async function depositByLink({
  token,
  notes,
  url,
  file,
}: {
  token: string;
  notes: string;
  url?: string;
  file?: File;
}): Promise<{ ok: true; number: number } | { ok: false; error: string }> {
  let path: string | null = null;
  if (file) {
    if (file.size > MAX_PRODUCTION_FILE_BYTES)
      return { ok: false, error: e.tooLarge };
    const slot = await openProviderSlot({ token, fileName: file.name });
    if (!slot.ok) return slot;
    const { error } = await createClient()
      .storage.from("production-files")
      .upload(slot.path, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });
    if (error) return { ok: false, error: e.upload };
    path = slot.path;
  }
  return depositProviderVersion({
    token,
    url: url ?? null,
    path,
    fileName: file?.name ?? null,
    notes,
  });
}
