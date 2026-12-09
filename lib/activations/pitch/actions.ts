"use server";

import { z } from "zod";

import {
  activationDone,
  activationFailure,
  invalid,
} from "@/lib/activations/result";
import { statsLinkOf } from "@/lib/activations/stats-links";
import { requireApproved } from "@/lib/auth/dal";
import { emailMessage } from "@/lib/email/link-email";
import { projectTitleOf } from "@/lib/email/outcome";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";
import { todayInParis } from "@/lib/insights/dates";
import { readPostStats } from "@/lib/integrations/post-stats";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

import { PITCH_PLATFORMS, PLAYLIST_PLATFORMS } from "./model";

// The gestures of a playlists action (Sacha, 07/12/2026). States by SQL
// functions (20261207100501); PDS OS deposits nothing itself, it keeps the
// declaration. The pitch's text is the campaign's « pitch » message without
// a target; a curator's pitch is one message to their target.

const t = activationPitch;
const ids = { projectId: z.uuid(), activationId: z.uuid() };

async function rpc(
  projectId: string,
  call: () => PromiseLike<{ error: { code?: string; message?: string } | null }>,
  done?: string,
): Promise<WriteResult> {
  await requireApproved();
  const { error } = await call();
  if (error) return activationFailure(error);
  activationDone(projectId);
  return done ? { ok: true, done } : { ok: true };
}

/** « Texte du pitch »: written, else rewritten while still a draft. */
export async function savePitchText(input: {
  projectId: string;
  activationId: string;
  body: string;
}): Promise<WriteResult> {
  const access = await requireApproved();
  const v = z
    .object({ ...ids, body: z.string().trim().min(1).max(20000) })
    .safeParse(input);
  if (!v.success) return invalid(t.prepare.textMissing);
  const supabase = await createClient();
  const { data: own } = await supabase
    .from("activation_messages")
    .select("id")
    .eq("activation_id", v.data.activationId)
    .is("target_id", null)
    .eq("kind", "pitch")
    .eq("status", "draft")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = own
    ? await supabase
        .from("activation_messages")
        .update({ body: v.data.body })
        .eq("id", own.id)
    : await supabase.from("activation_messages").insert({
        activation_id: v.data.activationId,
        target_id: null,
        kind: "pitch",
        channel: "email",
        body: v.data.body,
        organization_id: access.organizationId ?? "",
        project_id: v.data.projectId,
      });
  if (error) return activationFailure(error);
  // Said by a toast only (no banner for a draft saved).
  return activationDone(v.data.projectId);
}

export async function setPitchPlatforms(input: {
  projectId: string;
  activationId: string;
  platforms: string[];
}): Promise<WriteResult> {
  const v = z
    .object({ ...ids, platforms: z.array(z.enum(PITCH_PLATFORMS)) })
    .safeParse(input);
  if (!v.success) return invalid();
  const supabase = await createClient();
  return rpc(v.data.projectId, () =>
    supabase.rpc("set_pitch_platforms", {
      p_activation_id: v.data.activationId,
      p_platforms: v.data.platforms,
    }),
  );
}

/** « Lancer la campagne »: refused without the pitch, or without any
 * platform nor curator (launch_pitch). */
export async function launchPitch(input: {
  projectId: string;
  activationId: string;
  // The release's day: the due date given when the campaign has none.
  releaseDate: string | null;
}): Promise<WriteResult> {
  const v = z
    .object({ ...ids, releaseDate: z.iso.date().nullable() })
    .safeParse(input);
  if (!v.success) return invalid();
  const today = todayInParis();
  const due =
    v.data.releaseDate && v.data.releaseDate >= today
      ? v.data.releaseDate
      : today;
  const supabase = await createClient();
  return rpc(
    v.data.projectId,
    () =>
      supabase.rpc("launch_pitch", {
        p_activation_id: v.data.activationId,
        p_due_on: due,
      }),
    t.prepare.launched,
  );
}

/** « Pitch déposé »: a deposit made on the platform or through the
 * distributor, declared. */
export async function declarePitchDeposit(input: {
  projectId: string;
  activationId: string;
  platform: string;
}): Promise<WriteResult> {
  const v = z
    .object({ ...ids, platform: z.enum(PITCH_PLATFORMS) })
    .safeParse(input);
  if (!v.success) return invalid();
  const supabase = await createClient();
  return rpc(
    v.data.projectId,
    () =>
      supabase.rpc("declare_pitch_deposit", {
        p_activation_id: v.data.activationId,
        p_platform: v.data.platform,
      }),
    t.deposit.declared(t.platforms[v.data.platform]),
  );
}

export async function closePitchDeposits(input: {
  projectId: string;
  activationId: string;
}): Promise<WriteResult> {
  const v = z.object(ids).safeParse(input);
  if (!v.success) return invalid();
  const supabase = await createClient();
  return rpc(
    v.data.projectId,
    () =>
      supabase.rpc("close_pitch_deposits", {
        p_activation_id: v.data.activationId,
      }),
    t.deposit.closed,
  );
}

export async function noteCuratorReply(input: {
  projectId: string;
  targetId: string;
  name: string;
}): Promise<WriteResult> {
  const v = z
    .object({ projectId: z.uuid(), targetId: z.uuid(), name: z.string() })
    .safeParse(input);
  if (!v.success) return invalid();
  const supabase = await createClient();
  return rpc(
    v.data.projectId,
    () =>
      supabase.rpc("note_activation_target_reply", {
        p_target_id: v.data.targetId,
      }),
    t.deposit.repliedDone(v.data.name),
  );
}

/**
 * A curator's pitch, from the release day on: one message to their target
 * (the pitch's text and the public listen link), validated by whoever writes
 * the campaign (nobody else validates a pitch), then sent by PDS OS to the
 * address in the Réseau (`email`), else declared sent (`declare`) after a
 * copy. An e-mail that fails changes nothing but the message ready to send.
 */
export async function sendCuratorPitch(input: {
  projectId: string;
  activationId: string;
  targetId: string;
  body: string;
  how: "email" | "declare";
}): Promise<WriteResult> {
  const access = await requireApproved();
  const v = z
    .object({
      ...ids,
      targetId: z.uuid(),
      body: z.string().trim().min(1).max(20000),
      how: z.enum(["email", "declare"]),
    })
    .safeParse(input);
  if (!v.success) return invalid(t.prepare.textMissing);
  const supabase = await createClient();
  const { data: target } = await supabase
    .from("activation_targets")
    .select("contact_id")
    .eq("id", v.data.targetId)
    .eq("activation_id", v.data.activationId)
    .maybeSingle();
  if (!target) return invalid();
  const { data: contact } = await supabase
    .from("network_contacts")
    .select("name, email")
    .eq("id", target.contact_id)
    .maybeSingle();
  if (v.data.how === "email" && !contact?.email)
    return invalid(t.deposit.noAddress);
  const subject = t.deposit.subject(await projectTitleOf(v.data.projectId));
  const { data: open } = await supabase
    .from("activation_messages")
    .select("id, status")
    .eq("activation_id", v.data.activationId)
    .eq("target_id", v.data.targetId)
    .eq("kind", "pitch")
    .in("status", ["draft", "validated"])
    .limit(1)
    .maybeSingle();
  let messageId = open?.id ?? null;
  if (!messageId) {
    const { data, error } = await supabase
      .from("activation_messages")
      .insert({
        activation_id: v.data.activationId,
        target_id: v.data.targetId,
        kind: "pitch",
        channel: "email",
        subject,
        body: v.data.body,
        organization_id: access.organizationId ?? "",
        project_id: v.data.projectId,
      })
      .select("id")
      .single();
    if (error || !data) return activationFailure(error ?? {});
    messageId = data.id;
  }
  if (open?.status !== "validated") {
    const { error } = await supabase.rpc("advance_activation_message", {
      p_message_id: messageId,
      p_action: "validate",
      p_comment: "",
      p_sent_on: null,
      p_proof_url: null,
    });
    if (error) return activationFailure(error);
  }
  if (v.data.how === "email" && contact?.email) {
    const sent = await emailMessage({
      to: { name: contact.name, email: contact.email },
      subject,
      text: v.data.body,
    });
    if (sent !== "sent") {
      activationDone(v.data.projectId);
      return invalid(t.deposit.noAddress);
    }
  }
  const { error } = await supabase.rpc("advance_activation_message", {
    p_message_id: messageId,
    p_action: "declare_sent",
    p_comment: "",
    p_sent_on: todayInParis(),
    p_proof_url: null,
  });
  if (error) return activationFailure(error);
  activationDone(v.data.projectId);
  return { ok: true, done: t.deposit.sentTo(contact?.name ?? "") };
}

/** « Ajouter une playlist »: its name, platform, day and link; for a
 * Deezer link, its fans read by code (never typed). */
export async function addPlaylist(input: {
  projectId: string;
  activationId: string;
  name: string;
  platform: string;
  addedOn: string;
  url: string;
}): Promise<WriteResult> {
  const access = await requireApproved();
  const v = z
    .object({
      ...ids,
      name: z.string().trim().min(1).max(200),
      platform: z.enum(PLAYLIST_PLATFORMS),
      addedOn: z.iso.date(),
      url: z.union([z.url({ protocol: /^https$/ }).max(2000), z.literal("")]),
    })
    .safeParse(input);
  if (!v.success)
    return invalid(
      input.url && !z.url().safeParse(input.url).success
        ? t.measure.urlInvalid
        : t.measure.missing,
    );
  const link = statsLinkOf(v.data.url || null);
  const read =
    link?.platform === "deezer" ? await readPostStats(link) : null;
  const fans =
    read?.ok && typeof read.stats.figures.followers === "number"
      ? read.stats.figures.followers
      : null;
  const supabase = await createClient();
  const { error } = await supabase.from("activation_playlists").insert({
    activation_id: v.data.activationId,
    name: v.data.name,
    platform: v.data.platform,
    added_on: v.data.addedOn,
    url: v.data.url || null,
    fans,
    organization_id: access.organizationId ?? "",
    project_id: v.data.projectId,
  });
  if (error) return activationFailure(error);
  activationDone(v.data.projectId);
  return { ok: true, done: t.measure.added };
}

/** « Clore l'action » / « Clore sans playlist ». */
export async function closePitch(input: {
  projectId: string;
  activationId: string;
  count: number;
}): Promise<WriteResult> {
  const v = z
    .object({ ...ids, count: z.number().int().min(0) })
    .safeParse(input);
  if (!v.success) return invalid();
  const supabase = await createClient();
  return rpc(
    v.data.projectId,
    () =>
      supabase.rpc("close_activation", {
        p_activation_id: v.data.activationId,
        p_kind: "definitive",
        p_reserves: null,
        p_note: "",
      }),
    t.measure.closed(v.data.count),
  );
}
