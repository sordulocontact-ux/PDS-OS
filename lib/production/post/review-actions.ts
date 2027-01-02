"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import {
  COMMENT_CATEGORIES,
  COMMENT_STATUSES,
} from "@/lib/production/post/rules";
import {
  forbiddenPost,
  invalidPost,
  notFoundPost,
  postFailure,
  type PostResult,
} from "@/lib/production/post/result";
import { parseTimecode } from "@/lib/production/post/timecode";
import { prepDone } from "@/lib/production/prep-result";
import { createClient } from "@/lib/supabase/server";

// Feedback (parcours 17; the decision: montage-actions), by the owner or a creative
// director of the project while Production runs (production_can_review, in
// RLS and in the functions). The statuses' rules live in the database.

const commentSchema = z.object({
  projectId: z.uuid(),
  versionId: z.uuid(),
  // mm:ss or hh:mm:ss; empty = a general comment.
  timecode: z.string().max(12),
  category: z.enum(COMMENT_CATEGORIES),
  body: z.string().trim().min(1).max(2000),
  // An attachment already uploaded (the owner only: storage RLS).
  fileId: z.uuid().nullable(),
});

export async function addPostComment(
  input: z.input<typeof commentSchema>,
): Promise<PostResult> {
  await requireApproved();
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return invalidPost;
  const c = parsed.data;
  const timecode = parseTimecode(c.timecode);
  if (!timecode.ok) return invalidPost;
  const supabase = await createClient();
  const { data: version } = await supabase
    .from("production_versions")
    .select("organization_id, sheet_id")
    .eq("id", c.versionId)
    .eq("project_id", c.projectId)
    .maybeSingle();
  if (!version) return notFoundPost;
  const { error } = await supabase.from("production_version_comments").insert({
    organization_id: version.organization_id,
    project_id: c.projectId,
    sheet_id: version.sheet_id,
    version_id: c.versionId,
    timecode_ms: timecode.ms,
    category: c.category,
    body: c.body,
    file_id: c.fileId,
  });
  return error ? postFailure(error) : prepDone(c.projectId);
}

const statusSchema = z.object({
  projectId: z.uuid(),
  commentId: z.uuid(),
  status: z.enum(COMMENT_STATUSES),
});

/** Moves a feedback; « corrigé déclaré » goes through « à vérifier » (the
 * database refuses otherwise). */
export async function setPostCommentStatus(
  input: z.input<typeof statusSchema>,
): Promise<PostResult> {
  await requireApproved();
  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) return invalidPost;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("production_version_comments")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.commentId)
    .eq("project_id", parsed.data.projectId)
    .select("id");
  if (error) return postFailure(error);
  return data.length === 0 ? forbiddenPost : prepDone(parsed.data.projectId);
}

const commentRef = z.object({ projectId: z.uuid(), commentId: z.uuid() });

/** A feedback written by mistake, removed by whoever wrote it while the
 * version waits for its decision (RLS). */
export async function deletePostComment(
  input: z.input<typeof commentRef>,
): Promise<PostResult> {
  await requireApproved();
  const parsed = commentRef.safeParse(input);
  if (!parsed.success) return invalidPost;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("production_version_comments")
    .delete()
    .eq("id", parsed.data.commentId)
    .eq("project_id", parsed.data.projectId)
    .select("id");
  if (error) return postFailure(error);
  return data.length === 0 ? forbiddenPost : prepDone(parsed.data.projectId);
}
