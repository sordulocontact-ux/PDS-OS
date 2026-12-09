import {
  ASSISTANT_IMAGE_BUCKET,
  assistantFileExtension,
  assistantFileProblem,
  assistantFileTypeOf,
  assistantImagePathOf,
  assistantImageUrl,
  cleanAttachmentName,
  isAssistantSheetType,
} from "@/lib/assistant/image-rules";
import { getAccess } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

/**
 * An image or a table (.xlsx, .csv) joined to a question to PO
 * (docs/ASSISTANT.md § 2 quinquies), uploaded with the member's session
 * under "<person_id>/<uuid>.<ext>" (bucket policies: one's own folder only).
 * Answers the address the message keeps, and a table's cleaned name.
 * DELETE removes one taken back before sending.
 */
export async function POST(request: Request) {
  const access = await getAccess();
  if (access.state !== "approved" || !access.personId)
    return Response.json({ error: "unauthorized" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return Response.json({ error: "invalid_input" }, { status: 400 });
  const problem = assistantFileProblem(file);
  const mediaType = assistantFileTypeOf(file);
  if (problem || !mediaType)
    return Response.json(
      { error: problem ?? "type" },
      { status: problem === "size" ? 413 : 415 },
    );

  const path = `${access.personId}/${crypto.randomUUID()}.${assistantFileExtension(mediaType)}`;
  const supabase = await createClient();
  const { error } = await supabase.storage
    .from(ASSISTANT_IMAGE_BUCKET)
    // A Blob is stored under its own type: a .csv given Excel's type (or
    // none) is sent again under the type the bucket accepts.
    .upload(
      path,
      file.type === mediaType ? file : file.slice(0, file.size, mediaType),
      { contentType: mediaType, upsert: false },
    );
  if (error) {
    console.error("[assistant] file upload failed:", error.message);
    return Response.json({ error: "failed" }, { status: 502 });
  }
  const name = isAssistantSheetType(mediaType)
    ? cleanAttachmentName(file.name)
    : "";
  return Response.json({
    url: assistantImageUrl(path),
    mediaType,
    ...(name ? { filename: name } : {}),
  });
}

export async function DELETE(request: Request) {
  const access = await getAccess();
  if (access.state !== "approved" || !access.personId)
    return Response.json({ error: "unauthorized" }, { status: 401 });

  const url = new URL(request.url).searchParams.get("url") ?? "";
  const path = assistantImagePathOf(url);
  if (!path?.startsWith(`${access.personId}/`))
    return Response.json({ error: "invalid_input" }, { status: 400 });

  const supabase = await createClient();
  await supabase.storage.from(ASSISTANT_IMAGE_BUCKET).remove([path]);
  return new Response(null, { status: 204 });
}
