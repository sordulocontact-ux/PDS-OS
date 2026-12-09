import "server-only";

import { loadTargets } from "@/lib/activations/targets";
import { siteUrl } from "@/lib/auth/site-url";
import { routes } from "@/lib/auth/redirects";
import { createClient } from "@/lib/supabase/server";

import {
  isPitchPlatform,
  PITCH_PLATFORMS,
  PLAYLIST_PLATFORMS,
  type PitchPlatform,
  type PlaylistPlatform,
} from "./model";

export type PitchCurator = {
  targetId: string;
  name: string;
  email: string | null;
  // The pitch sent to them: its message and its day.
  messageId: string | null;
  sentOn: string | null;
  repliedAt: string | null;
};

export type PitchPlaylist = {
  id: string;
  name: string;
  platform: PlaylistPlatform;
  addedOn: string;
  url: string | null;
  fans: number | null;
};

export type PitchView = {
  // The pitch's text: the campaign's « pitch » message without a target.
  text: { id: string; body: string; editable: boolean } | null;
  platforms: { platform: PitchPlatform; depositedAt: string | null }[];
  curators: PitchCurator[];
  playlists: PitchPlaylist[];
  // Brief de sortie › Positionnement, confirmed.
  angle: string | null;
  // The title deposited at the distributor (Distribution › Dépôt declared).
  titleDeposited: boolean;
  // The public listen link (/l/…), when the release has its smartlink.
  listenUrl: string | null;
};

/** Everything the three points of a playlists action read, with the
 * viewer's session. */
export async function loadPitch(
  projectId: string,
  activationId: string,
  releaseId: string | null,
): Promise<PitchView> {
  const supabase = await createClient();
  const [messages, platforms, targets, replies, playlists, angle, deposits, releases] =
    await Promise.all([
      supabase
        .from("activation_messages")
        .select("id, target_id, kind, status, body, sent_on, created_at")
        .eq("activation_id", activationId)
        .eq("kind", "pitch")
        .neq("status", "cancelled")
        .order("created_at"),
      supabase
        .from("activation_pitch_platforms")
        .select("platform, deposited_at")
        .eq("activation_id", activationId),
      loadTargets(activationId),
      supabase
        .from("activation_targets")
        .select("id, replied_at")
        .eq("activation_id", activationId),
      supabase
        .from("activation_playlists")
        .select("id, name, platform, added_on, url, fans")
        .eq("activation_id", activationId)
        .order("added_on"),
      supabase
        .from("current_field_values")
        .select("value, status")
        .eq("project_id", projectId)
        .eq("deliverable", "strategy")
        .eq("field_key", "positioning")
        .eq("status", "confirmed")
        .maybeSingle(),
      supabase
        .from("distribution_declarations")
        .select("release_id")
        .eq("project_id", projectId)
        .eq("kind", "deposit")
        .is("withdrawn_at", null),
      supabase
        .from("releases")
        .select("id, smartlink_token, smartlink_enabled")
        .eq("project_id", projectId)
        .is("archived_at", null),
    ]);
  const own = (messages.data ?? []).filter((m) => m.target_id === null).at(-1);
  const sentTo = new Map(
    (messages.data ?? [])
      .filter((m) => m.target_id !== null)
      .map((m) => [m.target_id as string, m]),
  );
  const repliedAt = new Map(
    (replies.data ?? []).map((r) => [r.id, r.replied_at]),
  );
  const release =
    (releases.data ?? []).find((r) => r.id === releaseId) ??
    (releases.data ?? [])[0];
  return {
    text: own
      ? { id: own.id, body: own.body, editable: own.status === "draft" }
      : null,
    platforms: (platforms.data ?? [])
      .filter((p) => isPitchPlatform(p.platform))
      .map((p) => ({
        platform: p.platform as PitchPlatform,
        depositedAt: p.deposited_at,
      }))
      .toSorted(
        (a, b) =>
          PITCH_PLATFORMS.indexOf(a.platform) -
          PITCH_PLATFORMS.indexOf(b.platform),
      ),
    curators: targets
      .filter((x) => x.outcome === null)
      .map((x) => {
        const m = sentTo.get(x.id);
        return {
          targetId: x.id,
          name: x.contactName,
          email: x.contactEmail,
          messageId: m?.id ?? null,
          sentOn: m?.status === "sent_declared" ? (m.sent_on ?? null) : null,
          repliedAt: repliedAt.get(x.id) ?? null,
        };
      }),
    playlists: (playlists.data ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      platform: (PLAYLIST_PLATFORMS as readonly string[]).includes(p.platform)
        ? (p.platform as PlaylistPlatform)
        : "other",
      addedOn: p.added_on,
      url: p.url,
      fans: p.fans,
    })),
    angle:
      typeof angle.data?.value === "string" && angle.data.value.trim()
        ? angle.data.value
        : null,
    titleDeposited: (deposits.data ?? []).some(
      (d) => releaseId === null || d.release_id === null || d.release_id === releaseId,
    ),
    listenUrl:
      release?.smartlink_enabled && release.smartlink_token
        ? `${siteUrl()}${routes.smartlink(release.smartlink_token)}`
        : null,
  };
}
