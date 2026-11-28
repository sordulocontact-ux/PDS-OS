import "server-only";

import type { AudioState } from "@/lib/catalog/title-rules";
import { audioStateOf } from "@/lib/catalog/title-rules";
import { loadTitleAudioStatuses } from "@/lib/master-workflow/received";
import {
  isActiveParticipation,
  type ParticipationStatus,
} from "@/lib/projects/participation-rules";
import {
  titleCreditsState,
  titleDuration,
  titleGroupOf,
  titleAudioWord,
  type TitleAudioWord,
  type TitleCreditsState,
  type TitleGroup,
} from "@/lib/projects/title-lines-rules";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
} from "@/lib/projects/title-rules";
import { loadProjectTitles } from "@/lib/projects/titles";
import { createClient } from "@/lib/supabase/server";
import type { Tone } from "@/lib/ui/state-tones";

export type TitleLine = {
  id: string;
  label: string;
  group: TitleGroup;
  masterId: string | null;
  durationSeconds: number | null;
  // « PDS + Danilo »; the guests alone for a title still to be named.
  guests: string[];
  // The guests' status when none is confirmed yet: « Proposée ».
  pendingGuests: ParticipationStatus | null;
  audio: { word: TitleAudioWord; tone: Tone };
  // Null without a master: nothing credited yet.
  credits: TitleCreditsState | null;
};

/**
 * One line per title of a launched collective, in the project's order: its
 * duration, guests, audio (title-audio.ts) and credits (a composer and an
 * author at the Catalogue, none expected of an instrumental), read with the
 * viewer's session in four queries. The audio status is read from the Master's facts when the
 * project has a Master workflow, else every title reads « Sans fichier ».
 */
export async function loadTitleLines(projectId: string): Promise<TitleLine[]> {
  const titles = await loadProjectTitles(projectId);
  const masterIds = titles.flatMap((t) => (t.master ? [t.master.id] : []));
  const supabase = await createClient();
  const [statuses, files, credits, instrumentals] = await Promise.all([
    loadTitleAudioStatuses(projectId).catch(() => new Map()),
    masterIds.length
      ? supabase
          .from("master_files")
          .select("master_id, audio_state, duration_seconds, created_at")
          .in("master_id", masterIds)
          .eq("category", "audio")
      : { data: [], error: null },
    masterIds.length
      ? supabase
          .from("master_contributors")
          .select("master_id, role")
          .in("master_id", masterIds)
      : { data: [], error: null },
    masterIds.length
      ? supabase.from("masters").select("id, instrumental").in("id", masterIds)
      : { data: [], error: null },
  ]);
  if (files.error || credits.error || instrumentals.error)
    console.error(
      "loadTitleLines:",
      files.error?.message ??
        credits.error?.message ??
        instrumentals.error?.message,
    );
  const instrumentalIds = new Set(
    (instrumentals.data ?? []).flatMap((m) => (m.instrumental ? [m.id] : [])),
  );
  return titles.map((title) => {
    const masterId = title.master?.id ?? null;
    const own = (files.data ?? []).flatMap((f) => {
      const audioState = audioStateOf(f.audio_state);
      return f.master_id === masterId && audioState
        ? [
            {
              audioState: audioState as AudioState,
              durationSeconds: f.duration_seconds,
              createdAt: f.created_at,
            },
          ]
        : [];
    });
    const active = title.participations.filter((p) =>
      isActiveParticipation(p.status),
    );
    const named = masterNameOf(title.master) !== null || !!title.workingTitle;
    return {
      id: title.id,
      label: projectTitleLabel({
        position: title.position,
        workingTitle: title.workingTitle,
        masterTitle: masterNameOf(title.master),
        artists: titleGuestNames(title.participations),
      }),
      group: titleGroupOf(title),
      masterId,
      durationSeconds: titleDuration(own),
      guests: named || active.length ? active.map((p) => p.artist.name) : [],
      pendingGuests:
        active.length > 0 && active.every((p) => p.status === "proposed")
          ? "proposed"
          : null,
      audio: titleAudioWord(
        masterId ? (statuses.get(masterId) ?? null) : null,
        own.length > 0,
      ),
      credits: masterId
        ? titleCreditsState(
            (credits.data ?? [])
              .filter((c) => c.master_id === masterId)
              .map((c) => c.role),
            instrumentalIds.has(masterId),
          )
        : null,
    } satisfies TitleLine;
  });
}
