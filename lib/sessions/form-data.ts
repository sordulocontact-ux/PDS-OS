"use server";

import { requireApproved } from "@/lib/auth/dal";
import { loadCallContacts } from "@/lib/calls/invite";
import type { PrepPerson } from "@/lib/calls/prep/types";
import { listArtistOptions } from "@/lib/catalog/queries";
import { loadMembers } from "@/lib/framing/related";
import { demos } from "@/lib/i18n/fr/demos";
import { sessions } from "@/lib/i18n/fr/sessions";
import { projectTitleLabel, titleGuestNames } from "@/lib/projects/title-rules";
import { createClient } from "@/lib/supabase/server";

/** What the session form chooses from: artists, titles, projects, people. */
export type SessionFormData = {
  artists: Record<string, string>;
  // The Catalogue's titles and maquettes (« Nuit blanche (Maquette) »),
  // then the titles of collective projects not in the Catalogue yet
  // (`pt:` + their id: created there, provisional, at the session; lot 7).
  titles: Record<string, string>;
  projects: Record<string, string>;
  // The artists of each title (credits, or the guests of a title not in the
  // Catalogue yet), and each project's titles, listed first (02/01/2027).
  titleArtists: Record<string, string[]>;
  projectTitles: Record<string, string[]>;
  // Each project's artist: opened from a project, the session has it already.
  projectArtists: Record<string, string>;
  // The team (`m:`) and the Réseau (`c:`), as AttendeeChips lists them.
  people: PrepPerson[];
};

/** Read when « Nouvelle session » or « Modifier » opens. */
export async function loadSessionFormData(): Promise<SessionFormData> {
  const access = await requireApproved();
  const supabase = await createClient();
  const [artists, titles, projects, members, contacts, waiting, links] =
    await Promise.all([
      listArtistOptions(),
      supabase
        .from("masters")
        .select(
          "id, title, demo_status, credits:master_artists!master_artists_master_same_org(artist_id)",
        )
        .is("archived_at", null)
        .order("title"),
      supabase
        .from("projects")
        .select("id, title, artist_id")
        .is("archived_at", null)
        .order("title"),
      loadMembers(access),
      loadCallContacts(),
      supabase
        .from("project_titles")
        .select(
          "id, position, working_title, participations:title_participations!title_participations_title(artist_id, status, created_at, artist:artists!title_participations_artist_same_org(name)), project_id, project:projects!project_titles_project_same_org(title, collective, archived_at)",
        )
        .is("master_id", null)
        .neq("status", "abandoned")
        .order("position"),
      supabase.from("project_masters").select("project_id, master_id"),
    ]);
  const failed = projects.error ?? titles.error ?? waiting.error;
  if (failed) console.error("loadSessionFormData:", failed.message);
  // Each project's titles, once each: its Catalogue ones, then those still
  // waiting for their audio.
  const projectTitles: Record<string, string[]> = {};
  const add = (projectId: string, key: string) => {
    const list = (projectTitles[projectId] ??= []);
    if (!list.includes(key)) list.push(key);
  };
  for (const link of links.data ?? []) add(link.project_id, link.master_id);
  for (const t of waiting.data ?? []) add(t.project_id, `pt:${t.id}`);
  const titleArtists: Record<string, string[]> = Object.fromEntries([
    ...(titles.data ?? []).map((m) => [
      m.id,
      m.credits.map((c) => c.artist_id),
    ]),
    ...(waiting.data ?? []).map((t) => [
      `pt:${t.id}`,
      t.participations
        .filter((p) => p.status !== "declined" && p.status !== "withdrawn")
        .map((p) => p.artist_id),
    ]),
  ]);
  return {
    titleArtists,
    projectTitles,
    artists: Object.fromEntries(artists.map((a) => [a.id, a.name])),
    titles: Object.fromEntries([
      ...(titles.data ?? []).map((m) => [
        m.id,
        m.demo_status ? demos.inList(m.title) : m.title,
      ]),
      ...(waiting.data ?? []).flatMap((t) =>
        t.project?.collective && !t.project.archived_at
          ? [
              [
                `pt:${t.id}`,
                sessions.form.waitingTitle(
                  projectTitleLabel({
                    position: t.position,
                    workingTitle: t.working_title,
                    masterTitle: null,
                    artists: titleGuestNames(
                      [...t.participations]
                        .sort((a, b) =>
                          a.created_at.localeCompare(b.created_at),
                        )
                        .flatMap((p) =>
                          p.artist
                            ? [{ status: p.status, artist: p.artist }]
                            : [],
                        ),
                    ),
                  }),
                  t.project.title,
                ),
              ],
            ]
          : [],
      ),
    ]),
    projects: Object.fromEntries(
      (projects.data ?? []).map((p) => [p.id, p.title]),
    ),
    projectArtists: Object.fromEntries(
      (projects.data ?? []).flatMap((p) =>
        p.artist_id ? [[p.id, p.artist_id]] : [],
      ),
    ),
    people: [
      ...members.map((m) => ({
        key: `m:${m.personId}`,
        name: m.name,
        detail: sessions.form.teamDetail,
        external: false,
        invite: "app" as const,
        email: null,
      })),
      ...contacts.map((c) => ({
        key: `c:${c.contactId}`,
        name: c.name,
        detail: c.roles,
        external: true,
        invite: null,
        email: c.email?.toLowerCase() ?? null,
      })),
    ],
  };
}
