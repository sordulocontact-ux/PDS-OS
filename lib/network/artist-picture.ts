import "server-only";

import {
  ARTIST_PICTURE_BUCKET,
  PICTURE_EXTENSIONS,
} from "@/lib/catalog/picture-rules";
import { signArtistPictures } from "@/lib/catalog/pictures";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * One picture for an artist and their Réseau contact (Sacha, 17/12/2026: « l'image de la
 * personne dans le réseau sera la même image que dans catalogue »): a
 * contact linked to an artist shows the artist's picture (uploaded, else
 * Deezer's), read here and never copied; its own picture only when the
 * artist has none. By artist id, the URL to show.
 */
export async function artistPicturesOf(
  supabase: Supabase,
  artistIds: (string | null)[],
): Promise<Map<string, string>> {
  const ids = [...new Set(artistIds.filter((id): id is string => !!id))];
  const pictures = new Map<string, string>();
  if (ids.length === 0) return pictures;
  const { data, error } = await supabase
    .from("artists")
    .select("id, picture_path, picture_url")
    .in("id", ids);
  if (error) {
    console.error("artistPicturesOf:", error.message);
    return pictures;
  }
  const signed = await signArtistPictures(
    data.flatMap((a) => (a.picture_path ? [a.picture_path] : [])),
  );
  for (const a of data) {
    const url =
      (a.picture_path ? signed.get(a.picture_path) : undefined) ??
      a.picture_url;
    if (url) pictures.set(a.id, url);
  }
  return pictures;
}

/**
 * A picture chosen by hand on an artist's contact becomes the artist's too,
 * so the Catalogue and the Réseau keep one (storage RLS: manage_catalog; a
 * viewer without it keeps the contact's own picture, said in the log).
 */
export async function copyPictureToArtist(
  supabase: Supabase,
  input: { organizationId: string; artistId: string; file: File },
): Promise<void> {
  const ext = PICTURE_EXTENSIONS[input.file.type];
  if (!ext) return;
  const path = `${input.organizationId}/${input.artistId}/${crypto.randomUUID()}.${ext}`;
  const { data: before } = await supabase
    .from("artists")
    .select("picture_path")
    .eq("id", input.artistId)
    .maybeSingle();
  const uploaded = await supabase.storage
    .from(ARTIST_PICTURE_BUCKET)
    .upload(path, input.file, { contentType: input.file.type, upsert: false });
  if (uploaded.error) {
    console.error("copyPictureToArtist upload:", uploaded.error.message);
    return;
  }
  const { error } = await supabase
    .from("artists")
    .update({ picture_path: path })
    .eq("id", input.artistId);
  if (error) {
    console.error("copyPictureToArtist:", error.message);
    await supabase.storage.from(ARTIST_PICTURE_BUCKET).remove([path]);
    return;
  }
  if (before?.picture_path && before.picture_path !== path)
    await supabase.storage
      .from(ARTIST_PICTURE_BUCKET)
      .remove([before.picture_path]);
}
