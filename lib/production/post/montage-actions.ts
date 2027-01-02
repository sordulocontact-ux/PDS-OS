"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { emailContact } from "@/lib/email/contact-email";
import { projectTitleOf } from "@/lib/email/outcome";
import { fr } from "@/lib/i18n/fr";
import { todayInParis } from "@/lib/insights/dates";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { ensureContactLink } from "@/lib/portal/ensure-contact-link";
import { timecodeLabel } from "@/lib/production/post/labels";
import {
  forbiddenPost,
  holderSchema,
  invalidPost,
  notFoundPost,
  optionalText,
  postFailure,
  sheetOrganization,
} from "@/lib/production/post/result";
import { prepDone } from "@/lib/production/prep-result";
import { createClient } from "@/lib/supabase/server";
import { addDays } from "@/lib/strategy/calendar";
import { formatDay } from "@/lib/utils/day";
import type { WriteResult } from "@/lib/utils/write-result";

// « Montage » with one editor (Sacha, 01 and 02/01/2027): the editor is who
// holds the « edit » step, its due date and what is expected of them written
// there, each saved alone. Its state follows what happens — sent: in
// progress, a version validated: done — and is never asked. Their page is
// the person's page by project (/c), as in the Master and the Juridique.

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Result = WriteResult;

const t = fr.productionMontage;

const STEP =
  "id, person_id, contact_id, starts_on, ends_on, access_note, status" as const;

const editStepOf = (supabase: Supabase, sheetId: string) =>
  supabase
    .from("production_post_steps")
    .select(STEP)
    .eq("sheet_id", sheetId)
    .eq("step_key", "edit")
    .order("position")
    .limit(1)
    .maybeSingle();

/** The former editor's link to this deliverable stops, unless something
 * else of it is theirs. */
async function releaseContact(
  supabase: Supabase,
  sheetId: string,
  stepId: string,
  contactId: string,
) {
  const [{ data: others }, { data: sheet }] = await Promise.all([
    supabase
      .from("production_post_steps")
      .select("id")
      .eq("sheet_id", sheetId)
      .eq("contact_id", contactId)
      .neq("id", stepId)
      .limit(1),
    supabase
      .from("production_sheets")
      .select(
        "company_contact_id, director_contact_id, dop_contact_id, creative_ext_contact_id",
      )
      .eq("id", sheetId)
      .maybeSingle(),
  ]);
  if (others?.length || Object.values(sheet ?? {}).includes(contactId)) return;
  const { error } = await supabase.rpc("revoke_production_provider_link", {
    p_sheet_id: sheetId,
    p_contact_id: contactId,
  });
  if (error && !error.message.includes("link_not_found"))
    console.error("releaseContact:", error.message);
}

const editorSchema = z.object({
  projectId: z.uuid(),
  sheetId: z.uuid(),
  holder: holderSchema.optional(),
  dueOn: z.iso.date().nullable().optional(),
  word: optionalText(2000).optional(),
  rushes: optionalText(1000).optional(),
});

/** Who edits, for when, a word for them, where the rushes are: only what is
 * given changes. Another editor: nothing was sent to them yet. */
export async function saveEditor(
  input: z.input<typeof editorSchema>,
): Promise<Result> {
  await requireApproved();
  const parsed = editorSchema.safeParse(input);
  if (!parsed.success) return invalidPost;
  const { projectId, sheetId, holder, dueOn, word, rushes } = parsed.data;
  const supabase = await createClient();
  const { data: step, error: readError } = await editStepOf(supabase, sheetId);
  if (readError) return postFailure(readError);
  const fields = {
    ...(holder && {
      person_id: holder.personId,
      contact_id: holder.contactId,
      status: "todo",
    }),
    ...(dueOn !== undefined && {
      ends_on: dueOn,
      ...(dueOn &&
        step?.starts_on &&
        step.starts_on > dueOn && { starts_on: null }),
    }),
    ...(word !== undefined && { responsibilities: word }),
    ...(rushes !== undefined && { access_note: rushes }),
  };
  if (step) {
    const { data, error } = await supabase
      .from("production_post_steps")
      .update(fields)
      .eq("id", step.id)
      .select("id");
    if (error) return postFailure(error);
    if (data.length === 0) return forbiddenPost;
    if (holder && step.contact_id && step.contact_id !== holder.contactId)
      await releaseContact(supabase, sheetId, step.id, step.contact_id);
    return prepDone(projectId);
  }
  const organizationId = await sheetOrganization(supabase, projectId, sheetId);
  if (!organizationId) return notFoundPost;
  const { error } = await supabase.from("production_post_steps").insert({
    ...fields,
    organization_id: organizationId,
    project_id: projectId,
    sheet_id: sheetId,
    step_key: "edit",
    position: 0,
  });
  return error ? postFailure(error) : prepDone(projectId);
}

/** This deliverable on the contact's page, when it is not there yet. */
async function openOnPage(
  supabase: Supabase,
  sheetId: string,
  contactId: string,
): Promise<boolean> {
  const { data: active } = await supabase
    .from("production_provider_links")
    .select("id")
    .eq("sheet_id", sheetId)
    .eq("contact_id", contactId)
    .is("revoked_at", null)
    .gt("expires_at", new Date().toISOString())
    .limit(1);
  if (active?.length) return true;
  const { error } = await supabase.rpc("create_production_provider_link", {
    p_sheet_id: sheetId,
    p_contact_id: contactId,
  });
  if (error) console.error("openOnPage:", error.message);
  return !error;
}

async function contactName(supabase: Supabase, contactId: string) {
  const { data } = await supabase
    .from("network_contacts")
    .select("name")
    .eq("id", contactId)
    .maybeSingle();
  return data?.name ?? "";
}

const sendSchema = z.object({
  projectId: z.uuid(),
  sheetId: z.uuid(),
  // What the screen shows, proposed from the sheet and the shoot: kept.
  dueOn: z.iso.date().nullable(),
  rushes: optionalText(1000),
});

/** « Envoyer le lien »: what they need is on their page, and PDS OS e-mails
 * it when it can; else the link is there to copy. */
export async function sendToEditor(
  input: z.input<typeof sendSchema>,
): Promise<Result> {
  await requireApproved();
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return invalidPost;
  const { projectId, sheetId, dueOn, rushes } = parsed.data;
  const supabase = await createClient();
  const { data: step } = await editStepOf(supabase, sheetId);
  if (!step?.contact_id) return { ok: false, error: t.send.missing };
  const { data, error } = await supabase
    .from("production_post_steps")
    .update({
      status: "in_progress",
      ends_on: step.ends_on ?? dueOn,
      access_note: step.access_note ?? rushes,
      ...(step.starts_on &&
        (step.ends_on ?? dueOn) &&
        step.starts_on > (step.ends_on ?? dueOn)! && { starts_on: null }),
    })
    .eq("id", step.id)
    .select("id");
  if (error) return postFailure(error);
  if (data.length === 0) return forbiddenPost;
  if (!(await openOnPage(supabase, sheetId, step.contact_id)))
    return { ok: false, error: t.send.failed };
  const due = step.ends_on ?? dueOn;
  const [name, title] = await Promise.all([
    contactName(supabase, step.contact_id),
    projectTitleOf(projectId),
  ]);
  const sent = await emailContact({
    projectId,
    contactId: step.contact_id,
    subject: t.email.sendSubject(title),
    body: t.email.sendBody(due ? formatDay(due) : null),
    open: t.email.open,
  });
  if (sent !== "sent" && !(await ensureContactLink(projectId, step.contact_id)))
    return { ok: false, error: t.send.failed };
  prepDone(projectId);
  return sent === "sent"
    ? { ok: true, done: t.send.sent(name) }
    : { ok: true, notice: t.send.toCopy(name) };
}

const versionRef = z.object({ projectId: z.uuid(), versionId: z.uuid() });

/**
 * « Demander des corrections »: every feedback still open on the version goes
 * to who edits (else who made it, else whoever asks, who deposits the next
 * one), for three days later; on their page at once, e-mailed when it can.
 */
export async function askCorrections(
  input: z.input<typeof versionRef>,
): Promise<Result> {
  const access = await requireApproved();
  const parsed = versionRef.safeParse(input);
  if (!parsed.success) return invalidPost;
  const { projectId, versionId } = parsed.data;
  const supabase = await createClient();
  const { data: version } = await supabase
    .from("production_versions")
    .select("id, number, sheet_id, person_id, contact_id")
    .eq("id", versionId)
    .eq("project_id", projectId)
    .maybeSingle();
  if (!version) return notFoundPost;
  const [{ data: step }, { data: comments }] = await Promise.all([
    editStepOf(supabase, version.sheet_id),
    supabase
      .from("production_version_comments")
      .select("id, timecode_ms, body")
      .eq("version_id", versionId)
      .in("status", ["open", "acknowledged"])
      .order("timecode_ms", { nullsFirst: true })
      .order("created_at"),
  ]);
  if (!comments?.length) return { ok: false, error: t.watch.commentMissing };
  const held = step?.contact_id || step?.person_id ? step : version;
  const contactId = held.contact_id;
  const personId = contactId ? null : (held.person_id ?? access.personId);
  const due = addDays(todayInParis(), 3);
  const { data: requestId, error } = await supabase.rpc(
    "request_production_corrections",
    {
      p_version_id: versionId,
      p_comment_ids: comments.map((c) => c.id),
      // The function takes one of the two, the other null.
      p_person_id: personId as string,
      p_contact_id: contactId as string,
      p_due_on: due,
      p_message: "",
    },
  );
  if (error) return postFailure(error);
  const { error: sendError } = await supabase.rpc(
    "send_production_corrections",
    { p_request_id: requestId },
  );
  if (sendError) return postFailure(sendError);
  await schedulePendingPushes();
  prepDone(projectId);
  if (!contactId) return { ok: true, done: t.watch.asked };
  await openOnPage(supabase, version.sheet_id, contactId);
  const [name, title] = await Promise.all([
    contactName(supabase, contactId),
    projectTitleOf(projectId),
  ]);
  const sent = await emailContact({
    projectId,
    contactId,
    subject: t.email.correctionsSubject(title, version.number),
    body: t.email.correctionsBody(
      formatDay(due),
      comments.map((c) => `- ${timecodeLabel(c.timecode_ms)} : ${c.body}`),
    ),
    open: t.email.open,
  });
  return sent === "sent"
    ? { ok: true, done: t.watch.askedTo(name) }
    : { ok: true, notice: t.watch.askedToCopy(name) };
}

/** « Valider »: the creative validation; the edit is done. */
export async function approveMontage(
  input: z.input<typeof versionRef>,
): Promise<Result> {
  await requireApproved();
  const parsed = versionRef.safeParse(input);
  if (!parsed.success) return invalidPost;
  const { projectId, versionId } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_production_version", {
    p_version_id: versionId,
    p_decision: "approve",
    p_note: "",
  });
  if (error) return postFailure(error);
  const { data: version } = await supabase
    .from("production_versions")
    .select("sheet_id")
    .eq("id", versionId)
    .maybeSingle();
  // The owner's right: a creative director's validation leaves it to read.
  if (version)
    await supabase
      .from("production_post_steps")
      .update({ status: "done" })
      .eq("sheet_id", version.sheet_id)
      .eq("step_key", "edit")
      .or("person_id.not.is.null,contact_id.not.is.null");
  await schedulePendingPushes();
  return prepDone(projectId);
}
