"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import { listError } from "@/lib/network/list-errors";
import { asNetworkListIcon } from "@/lib/network/list-look";
import { networkListRoutes } from "@/lib/network/lists-types";
import {
  MAX_UPLOADED_PICTURE_BYTES,
  NETWORK_PICTURE_BUCKET,
  NETWORK_PICTURE_EXTENSIONS,
} from "@/lib/network/picture-rules";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// The icon or picture of a list (Ibé, 09/12/2026). The picture is cropped
// square and resized in the browser, kept in the Réseau's private bucket
// under `<organization>/lists/<list>/`; the database decides who may
// (set_network_list_look: the author alone) and refuses a path of another
// list.

const idSchema = z.uuid();

/**
 * « Changer l'image »: the form's `icon` (a key, empty for the default),
 * `image` (a new file) and `imageRemoved` ("1"). A new file wins, then a
 * removal; otherwise the picture stays. A picture replaces the icon.
 */
export async function setNetworkListLook(form: FormData): Promise<WriteResult> {
  const t = fr.network.folders.look;
  const access = await requireApproved();
  const listId = idSchema.safeParse(form.get("listId"));
  if (!listId.success || !access.organizationId)
    return { ok: false, error: fr.network.lists.errors.failed };
  const file = form.get("image");
  const upload = file instanceof File && file.size > 0 ? file : null;
  if (
    upload &&
    (!NETWORK_PICTURE_EXTENSIONS[upload.type] ||
      upload.size > MAX_UPLOADED_PICTURE_BYTES)
  )
    return { ok: false, error: t.unreadable };
  const icon = asNetworkListIcon(form.get("icon"));

  const supabase = await createClient();
  const storage = supabase.storage.from(NETWORK_PICTURE_BUCKET);
  const { data: current } = await supabase
    .from("network_lists")
    .select("image_path")
    .eq("id", listId.data)
    .maybeSingle();
  if (!current) return { ok: false, error: fr.network.lists.errors.notFound };

  let image = form.get("imageRemoved") === "1" ? null : current.image_path;
  let uploaded: string | null = null;
  if (upload) {
    uploaded = `${access.organizationId}/lists/${listId.data}/${crypto.randomUUID()}.${NETWORK_PICTURE_EXTENSIONS[upload.type]}`;
    const { error } = await storage.upload(uploaded, upload, {
      contentType: upload.type,
      upsert: false,
    });
    if (error) {
      console.error("setNetworkListLook upload:", error.message);
      return { ok: false, error: t.failed };
    }
    image = uploaded;
  }
  const { error } = await supabase.rpc("set_network_list_look", {
    p_list_id: listId.data,
    p_icon: image ? "" : (icon ?? ""),
    p_image_path: image ?? "",
  });
  if (error) {
    if (uploaded) await storage.remove([uploaded]);
    return { ok: false, error: listError("setNetworkListLook", error) };
  }
  if (current.image_path && current.image_path !== image)
    await storage.remove([current.image_path]);
  revalidatePath(networkListRoutes.lists, "layout");
  revalidatePath("/app/network");
  return { ok: true, done: t.done };
}
