// Playlists (Sacha, 07/12/2026): the platforms a pitch goes to and how long
// before the release each team must have it — Spotify for Artists at least
// 7 days before (Spotify's help), Deezer through the distributor 7 days
// before (Deezer's help), Apple Music through the distributor (partners
// only, no official delay found), Amazon Music for Artists. Where a deposit
// card stands is computed here, never stored. Pure, client-safe.

import { addDays } from "@/lib/strategy/calendar";

export const PITCH_PLATFORMS = [
  "spotify",
  "apple_music",
  "deezer",
  "amazon_music",
] as const;
export type PitchPlatform = (typeof PITCH_PLATFORMS)[number];
export const isPitchPlatform = (v: unknown): v is PitchPlatform =>
  PITCH_PLATFORMS.includes(v as PitchPlatform);

// Chosen by default when the pitch is first prepared (proto).
export const DEFAULT_PITCH_PLATFORMS: PitchPlatform[] = [
  "spotify",
  "apple_music",
  "deezer",
];

/** Days before the release a platform's team must have the pitch; null:
 * no official delay. */
export const PITCH_LEAD: Record<PitchPlatform, number | null> = {
  spotify: 7,
  apple_music: null,
  deezer: 7,
  amazon_music: null,
};

// Where an obtained playlist lives: the four, or another.
export const PLAYLIST_PLATFORMS = [...PITCH_PLATFORMS, "other"] as const;
export type PlaylistPlatform = (typeof PLAYLIST_PLATFORMS)[number];

export type DepositState =
  | { kind: "done"; on: string }
  | { kind: "late"; since: string }
  | { kind: "locked" }
  | { kind: "open"; before: string | null };

/**
 * A platform's card in « Déposer les pitchs »: deposited, too late (past its
 * delay before the release), locked while the title is not deposited at the
 * distributor (decision of 07/12/2026), else open — with its deadline.
 */
export function depositState(i: {
  platform: PitchPlatform;
  depositedAt: string | null;
  releaseDate: string | null;
  today: string;
  titleDeposited: boolean;
}): DepositState {
  if (i.depositedAt) return { kind: "done", on: i.depositedAt.slice(0, 10) };
  const lead = PITCH_LEAD[i.platform];
  const before =
    lead !== null && i.releaseDate ? addDays(i.releaseDate, -lead) : null;
  if (before && i.today > before) return { kind: "late", since: before };
  if (!i.titleDeposited) return { kind: "locked" };
  return { kind: "open", before };
}

/** A curator adds only a title already out: from the release day on. */
export const curatorOpen = (releaseDate: string | null, today: string) =>
  releaseDate === null || today >= releaseDate;
