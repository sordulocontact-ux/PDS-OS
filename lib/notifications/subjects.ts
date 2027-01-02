import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { routes } from "@/lib/auth/redirects";
import { withRelease } from "@/lib/distribution/scope";
import type { NotificationSubject } from "@/lib/notifications/types";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
} from "@/lib/projects/title-rules";
import type { Database } from "@/lib/supabase/database.types";

// A collective's participation confirmed or declined (retours d'Ibé du
// 18/11/2026): the notification names the artist and the title as the
// project calls it now (« Titre de Jay (à nommer) »), read with the
// reader's session (RLS: whoever sees the project). Never the interlocutor.

const SELECT =
  "id, artist:artists!title_participations_artist_same_org(name), title:project_titles!title_participations_title(position, working_title, link:project_masters!project_titles_link(master:masters!project_masters_master_same_org(title, title_is_provisional)), participations:title_participations!title_participations_title(status, created_at, artist:artists!title_participations_artist_same_org(name)))";

/** The artist and the title of each participation a notification is
 * about, by participation id; a participation the reader no longer sees is
 * left out (the text then stays general). */
export async function loadParticipationSubjects(
  supabase: SupabaseClient<Database>,
  rows: ReadonlyArray<{ kind: string; subject_id: string | null }>,
): Promise<Map<string, NotificationSubject>> {
  const ids = [
    ...new Set(
      rows
        .filter((r) => r.kind.startsWith("participation_") && r.subject_id)
        .map((r) => r.subject_id!),
    ),
  ];
  if (ids.length === 0) return new Map();
  const { data, error } = await supabase
    .from("title_participations")
    .select(SELECT)
    .in("id", ids);
  if (error) console.error("loadParticipationSubjects:", error.message);
  const subjects = new Map<string, NotificationSubject>();
  for (const row of data ?? []) {
    if (!row.artist || !row.title) continue;
    const master = row.title.link?.master ?? null;
    const guests = [...row.title.participations]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .flatMap((p) =>
        p.artist ? [{ status: p.status, artist: p.artist }] : [],
      );
    subjects.set(row.id, {
      artist: row.artist.name,
      title: projectTitleLabel({
        position: row.title.position,
        workingTitle: row.title.working_title,
        masterTitle: masterNameOf(
          master
            ? { title: master.title, provisional: master.title_is_provisional }
            : null,
        ),
        artists: titleGuestNames(guests),
      }),
    });
  }
  return subjects;
}

// The kinds whose text names a deal's artist and project (20261212100201).
const DEAL_KINDS = new Set(["deal_withdrawn", "deal_nudged"]);

/** The artist and the project of each PDS MIC's deal a notification is
 * about, by deal id, read with the reader's session: the deal under its RLS
 * (its negotiator reads it), the project's name by read_deal_context (he
 * sees no project). A deal he no longer reads is left out. */
export async function loadDealSubjects(
  supabase: SupabaseClient<Database>,
  rows: ReadonlyArray<{ kind: string; subject_id: string | null }>,
): Promise<Map<string, NotificationSubject>> {
  const ids = [
    ...new Set(
      rows
        .filter((r) => DEAL_KINDS.has(r.kind) && r.subject_id)
        .map((r) => r.subject_id!),
    ),
  ];
  if (ids.length === 0) return new Map();
  const [deals, context] = await Promise.all([
    supabase
      .from("deals")
      .select("id, artist:artists!deals_artist_same_org(name)")
      .in("id", ids),
    supabase.rpc("read_deal_context", { p_deal_ids: ids }),
  ]);
  if (deals.error) console.error("loadDealSubjects:", deals.error.message);
  if (context.error)
    console.error("loadDealSubjects context:", context.error.message);
  const projectOf = new Map(
    (context.data ?? []).map((row) => [row.deal_id, row.project_title]),
  );
  const subjects = new Map<string, NotificationSubject>();
  for (const row of deals.data ?? []) {
    const project = projectOf.get(row.id);
    if (row.artist && project)
      subjects.set(row.id, { artist: row.artist.name, title: project });
  }
  return subjects;
}

/** A release's delivery file submitted or decided (test PDS Mic C2): the
 * notification names the title and opens its dossier, by version id. */
export async function loadDossierSubjects(
  supabase: SupabaseClient<Database>,
  rows: ReadonlyArray<{ kind: string; subject_id: string | null }>,
): Promise<Map<string, { title: string; href: string }>> {
  const ids = rows
    .filter((r) => r.kind.startsWith("distribution_version_") && r.subject_id)
    .map((r) => r.subject_id!);
  if (ids.length === 0) return new Map();
  const { data, error } = await supabase
    .from("distribution_versions")
    .select(
      "id, project_id, release_id, release:releases!distribution_versions_release(title)",
    )
    .in("id", ids);
  if (error) console.error("loadDossierSubjects:", error.message);
  return new Map(
    (data ?? []).flatMap((row) =>
      row.release_id && row.release
        ? [
            [
              row.id,
              {
                title: row.release.title,
                href: withRelease(
                  routes.projectReleaseStep(row.project_id, "dossier"),
                  row.release_id,
                ),
              },
            ] as const,
          ]
        : [],
    ),
  );
}
