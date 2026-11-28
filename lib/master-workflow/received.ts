import "server-only";

import { withDownloadName } from "@/lib/catalog/file-rules";
import { audioStateOf } from "@/lib/catalog/title-rules";
import { journeyTitleStatus, startsOf } from "@/lib/master-workflow/journey";
import { masterJourneyContext } from "@/lib/master-workflow/journey-context";
import type { SourceVersion } from "@/lib/master-workflow/source-step";
import type { TitleAudioStatus } from "@/lib/master-workflow/title-audio";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

type Credit = { contactId: string | null; name: string } | null;

/** A master final received from outside, as the Master final checks it
 * (subject 12): the file, the other masters finals of the title
 * (« Versions complémentaires »), who mixed and mastered it (the title's
 * credits), whether and by whom it was checked. */
export type ReceivedMaster = {
  file: SourceVersion;
  others: SourceVersion[];
  checked: boolean;
  checkedBy: string | null;
  checkedAt: string | null;
  mixedBy: Credit;
  masteredBy: Credit;
};

/**
 * Each title of the project whose master final was received from outside
 * (title-audio.ts: no source, no version, no step reopened), keyed by its
 * master. Read with the viewer's session; files signed for an hour.
 */
export async function loadReceivedMasters(
  projectId: string,
): Promise<Map<string, ReceivedMaster>> {
  const { facts } = await masterJourneyContext(projectId);
  const titles = facts.titles.filter(
    (title) => journeyTitleStatus(facts, title).source === "received",
  );
  const result = new Map<string, ReceivedMaster>();
  if (titles.length === 0) return result;
  const ids = titles.map((title) => title.id);
  const supabase = await createClient();
  const [files, credits] = await Promise.all([
    supabase
      .from("master_files")
      .select(
        "id, master_id, series_id, file_name, audio_state, version, path, mime, bytes, duration_seconds, created_at, author:people!master_files_created_by_fkey(first_name, last_name)",
      )
      .in("master_id", ids)
      .eq("category", "audio")
      .eq("audio_state", "final_master")
      .order("created_at", { ascending: false }),
    supabase
      .from("master_contributors")
      .select("master_id, role, name, contact_id")
      .in("master_id", ids)
      .in("role", ["mix_engineer", "mastering_engineer"])
      .order("created_at"),
  ]);
  if (files.error || credits.error)
    console.error(
      "loadReceivedMasters:",
      files.error?.message ?? credits.error?.message,
    );
  const rows = files.data ?? [];
  const signed = rows.length
    ? await supabase.storage.from("master-files").createSignedUrls(
        rows.map((f) => f.path),
        3600,
      )
    : null;
  const urlOf = new Map(
    (signed?.data ?? []).flatMap((e) =>
      e.path && e.signedUrl ? [[e.path, e.signedUrl] as const] : [],
    ),
  );
  const creditOf = (masterId: string, role: string): Credit => {
    const row = (credits.data ?? []).find(
      (c) => c.master_id === masterId && c.role === role,
    );
    return row ? { contactId: row.contact_id, name: row.name } : null;
  };

  for (const title of titles) {
    const start = startsOf(facts).find((s) => s.masterId === title.id) ?? null;
    const status = journeyTitleStatus(facts, title);
    const versions: SourceVersion[] = rows
      .filter((f) => f.master_id === title.id)
      .map((f) => {
        const url = urlOf.get(f.path) ?? null;
        return {
          id: f.id,
          fileName: f.file_name,
          audioState: audioStateOf(f.audio_state) ?? "final_master",
          version: f.version,
          addedBy: f.author
            ? personName(f.author.first_name, f.author.last_name)
            : null,
          createdAt: f.created_at,
          listenUrl: url,
          downloadUrl: url && withDownloadName(url, f.file_name),
          mime: f.mime,
          bytes: f.bytes,
          durationSeconds: f.duration_seconds,
          locked: f.id === start?.checkedFileId,
        };
      });
    const file = versions.find((v) => v.id === status.receivedFileId);
    if (!file) continue;
    // The other masters finals of the title, the newest of each series: a
    // file replaced by « Remplacer » is not a complementary version.
    const seriesOf = new Map(rows.map((f) => [f.id, f.series_id]));
    const seen = new Set([seriesOf.get(file.id)]);
    const others = versions.filter((v) => {
      const series = seriesOf.get(v.id);
      if (seen.has(series)) return false;
      seen.add(series);
      return true;
    });
    result.set(title.id, {
      file,
      others,
      checked: status.master === "final",
      checkedBy: start?.checkedBy ?? null,
      checkedAt: start?.checkedAt ?? null,
      mixedBy: creditOf(title.id, "mix_engineer"),
      masteredBy: creditOf(title.id, "mastering_engineer"),
    });
  }
  return result;
}

/**
 * The audio status of every title of the project (title-audio.ts), keyed
 * by its master: point of departure, source, master final. For whoever
 * lists the titles with their audio (the Vue d'ensemble's titles, lot L8).
 * A launched project only (masterJourneyContext); elsewhere, titleAudioStatus
 * on the rows read.
 */
export async function loadTitleAudioStatuses(
  projectId: string,
): Promise<Map<string, TitleAudioStatus>> {
  const { facts } = await masterJourneyContext(projectId);
  return new Map(
    facts.titles.map((title) => [title.id, journeyTitleStatus(facts, title)]),
  );
}
