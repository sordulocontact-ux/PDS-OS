import "server-only";

import { can, type Access } from "@/lib/auth/access";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import { mergeParticipants } from "@/lib/legal/formalities/merge-participants";
import { readCreators } from "@/lib/legal/formalities/participants";
import {
  QUALITY_OF_ROLE,
  SACEM_725,
  type FormalityStatus,
} from "@/lib/legal/formalities/definition";
import {
  prefillSacem725,
  QUALITIES_OF_SPLIT_ROLE,
  type SplitShare,
} from "@/lib/legal/formalities/prefill";
import type {
  FormalityView,
  TitleFormality,
} from "@/lib/legal/formalities/types";
import { exactShare, unitsOf } from "@/lib/legal/splits/shares";
import { legalClearanceRows } from "@/lib/legal/shared-rows";
import { houseArtistId } from "@/lib/projects/collective-rules";
import { createClient } from "@/lib/supabase/server";

// The SACEM 725 formality of each title of a project (ticket Juridique 06),
// read with the viewer's session (RLS: manage_legal on a visible project).

const asText = (value: unknown): Record<string, string> =>
  value && typeof value === "object"
    ? Object.fromEntries(
        Object.entries(value as Record<string, unknown>).map(([k, v]) => [
          k,
          String(v ?? ""),
        ]),
      )
    : {};

export async function loadFormalities(
  project: { id: string; masters: Array<{ id: string; title: string }> },
  access: Access,
): Promise<TitleFormality[]> {
  const supabase = await createClient();
  const masterIds = project.masters.map((m) => m.id);
  if (masterIds.length === 0) return [];
  const none = { data: [], error: null };
  const [
    masters,
    performers,
    credits,
    clearances,
    formalities,
    publishing,
    publisherSplits,
    release,
    distribution,
    splits,
    guests,
    organization,
  ] = await Promise.all([
    supabase
      .from("masters")
      .select("id, title, duration_seconds, audio_state, iswc, variant_label")
      .in("id", masterIds),
    supabase
      .from("master_artists")
      .select(
        "master_id, role, artist:artists!master_artists_artist_same_org(id, name, contacts:network_contacts!network_contacts_artist_same_org(id))",
      )
      .in("master_id", masterIds),
    supabase
      .from("master_contributors")
      .select("master_id, name, role, contact_id, created_at")
      .in("master_id", masterIds)
      .order("created_at"),
    legalClearanceRows(project.id),
    supabase
      .from("legal_formalities")
      .select(
        "id, master_id, status, reopened, partial_reason, submission_proof, submitted_at, completion_proof, completed_at, external_id, submission_file, completion_file, rejected_at, rejection_reason, stale_title",
      )
      .eq("project_id", project.id)
      .eq("definition_key", SACEM_725),
    // A signed publishing contract of the project (RLS: the contracts the
    // viewer may read).
    supabase
      .from("contracts")
      .select("title")
      .eq("project_id", project.id)
      .eq("type", "publishing")
      .eq("status", "signed")
      .order("signed_on", { ascending: false })
      .limit(1)
      .maybeSingle(),
    // The publishers of each title's publishing split: their name only.
    supabase
      .from("master_splits")
      .select("master_id, party, contact_id")
      .in("master_id", masterIds)
      .eq("kind", "publishing")
      .eq("role", "publisher")
      .order("share", { ascending: false }),
    // The planned release: the first exploitation proposed (JUR-02).
    // (lot 13: a collective's earliest live release, never an archived one)
    supabase
      .rpc("next_release_date", { p_project_id: project.id })
      .then(({ data, error }) => ({
        data: data ? { planned_release_date: data } : null,
        error,
      })),
    // The distribution's territories: the territories ceded proposed.
    supabase
      .from("distribution_dossiers")
      .select("territory_mode, territories")
      .eq("project_id", project.id)
      .maybeSingle(),
    confirmedSplits(supabase, masterIds),
    // A collective's confirmed guests are performers of their title too,
    // credited in the Catalogue or not yet.
    supabase
      .from("title_participations")
      .select(
        "artist:artists!title_participations_artist_same_org(name), title:project_titles!title_participations_title(master_id)",
      )
      .eq("project_id", project.id)
      .eq("status", "confirmed"),
    // Its name tells the house artist (the label) from the others.
    supabase
      .from("organizations")
      .select("name")
      .eq("id", access.organizationId ?? "")
      .maybeSingle(),
  ]);
  // The publishers of a title: those of its confirmed split when it names
  // any (PDS Éditions among them, JUR-03), else those of the title's own
  // publishing split (Catalogue). Never typed twice (Verre clair, 07/12).
  const publishersOf = (masterId: string) => {
    const confirmed = (splits.get(masterId) ?? []).filter(
      (s) => s.role === "publisher",
    );
    return confirmed.length > 0
      ? confirmed.map((s) => ({ party: s.name, contact_id: s.contactId }))
      : (publisherSplits.data ?? [])
          .filter((s) => s.master_id === masterId)
          .map((s) => ({ party: s.party, contact_id: s.contact_id }));
  };
  // A main artist's Réseau contact (the one linked to the artist).
  const artistContact = (p: {
    artist: { contacts: Array<{ id: string }> } | null;
  }) => p.artist?.contacts[0]?.id ?? null;
  const contactIds = [
    ...new Set([
      ...[
        ...[...splits.values()]
          .flat()
          .map((s) => ({ contact_id: s.contactId })),
        ...(credits.data ?? []),
        ...masterIds.flatMap((id) => publishersOf(id)),
      ].flatMap((c) => (c.contact_id ? [c.contact_id] : [])),
      ...(performers.data ?? []).flatMap((p) => {
        const id = artistContact(p);
        return id ? [id] : [];
      }),
    ]),
  ];
  const fIds = (formalities.data ?? []).map((f) => f.id);
  const [details, values, documents, signatures, links] = await Promise.all([
    contactIds.length > 0
      ? supabase
          .from("contact_legal_details")
          .select("contact_id, details")
          .in("contact_id", contactIds)
      : Promise.resolve(none),
    fIds.length > 0
      ? supabase
          .from("legal_formality_values")
          .select(
            "formality_id, field_key, value, source, status, validated_at",
          )
          .in("formality_id", fIds)
      : Promise.resolve(none),
    fIds.length > 0
      ? supabase
          .from("legal_formality_documents")
          .select("formality_id, version, created_at")
          .in("formality_id", fIds)
          .order("version", { ascending: false })
      : Promise.resolve(none),
    fIds.length > 0
      ? supabase
          .from("legal_formality_signatures")
          .select(
            "id, formality_id, document_version, signer, role, status, proof, signed_at, contact_id, via, signed_on, file_path, house, superseded_at",
          )
          .in("formality_id", fIds)
      : Promise.resolve(none),
    // Who has a private page on this project (/c/): they sign there.
    fIds.length > 0
      ? supabase
          .from("project_contact_links")
          .select("contact_id")
          .eq("project_id", project.id)
          .is("revoked_at", null)
          .gt("expires_at", new Date().toISOString())
      : Promise.resolve(none),
  ]);
  const linked = new Set((links.data ?? []).map((l) => l.contact_id));
  // The signed bulletins deposited by a link: « Voir le PDF », one hour.
  // With the proofs of deposit and registration (JUR-03), by their path.
  const filed = [
    ...(signatures.data ?? []).flatMap((s) =>
      s.file_path ? [{ id: s.id, path: s.file_path }] : [],
    ),
    ...(formalities.data ?? []).flatMap((f) =>
      [f.submission_file, f.completion_file].flatMap((path) =>
        path ? [{ id: path, path }] : [],
      ),
    ),
  ];
  const urlOf = new Map<string, string>();
  if (filed.length > 0) {
    const { data } = await supabase.storage
      .from("formality-signatures")
      .createSignedUrls(
        filed.map((f) => f.path),
        3600,
      );
    filed.forEach((f, i) => {
      const url = data?.[i]?.signedUrl;
      if (url) urlOf.set(f.id, url);
    });
  }
  const detailsOf = new Map(
    (details.data ?? []).map((d) => [d.contact_id, asText(d.details)]),
  );

  return Promise.all(
    project.masters.map(async (m): Promise<TitleFormality> => {
      const master = (masters.data ?? []).find((x) => x.id === m.id);
      const f = (formalities.data ?? []).find((x) => x.master_id === m.id);
      const prefill = prefillSacem725({
        title: m.title,
        durationSeconds: master?.duration_seconds ?? null,
        audioState: master?.audio_state ?? null,
        iswc: master?.iswc ?? null,
        performers: [
          ...new Set([
            ...(performers.data ?? [])
              .filter((p) => p.master_id === m.id)
              .flatMap((p) => (p.artist?.name ? [p.artist.name] : [])),
            ...(guests.data ?? [])
              .filter((g) => g.title?.master_id === m.id)
              .flatMap((g) => (g.artist?.name ? [g.artist.name] : [])),
          ]),
        ],
        mainArtists: (performers.data ?? [])
          .filter((p) => p.master_id === m.id && p.role === "main")
          // The label as main artist (a PDS Mic single) writes nothing and
          // signs nothing: never a participant of the bulletin.
          .filter(
            (p) =>
              !p.artist ||
              !houseArtistId([p.artist], organization.data?.name ?? null),
          )
          .flatMap((p) => {
            if (!p.artist?.name) return [];
            const contactId = artistContact(p);
            return [
              {
                artistId: p.artist.id,
                name: p.artist.name,
                contactId,
                details: contactId ? (detailsOf.get(contactId) ?? {}) : {},
              },
            ];
          }),
        credits: (credits.data ?? [])
          .filter((c) => c.master_id === m.id)
          .map((c) => ({
            name: c.name,
            role: c.role as ContributorRole,
            contactId: c.contact_id,
            details: c.contact_id ? (detailsOf.get(c.contact_id) ?? {}) : {},
          })),
        publishers: publishersOf(m.id).map((s) => ({
          name: s.party,
          contactId: s.contact_id,
          details: s.contact_id ? (detailsOf.get(s.contact_id) ?? {}) : {},
        })),
        signedPublishingContract: publishing.data?.title ?? null,
        splitShares:
          splits.get(m.id)?.map((s) => ({
            ...s,
            details: s.contactId ? detailsOf.get(s.contactId) : undefined,
          })) ?? null,
        releaseDate: release.data?.planned_release_date ?? null,
        variantLabel: master?.variant_label ?? null,
        distribution: distribution.data
          ? {
              mode: distribution.data.territory_mode,
              territories: distribution.data.territories ?? [],
            }
          : null,
      });
      // Kept for the people added by hand: they take their share too.
      const splitShares = splits.get(m.id) ?? null;
      let formality: FormalityView | null = null;
      if (f) {
        const current = (documents.data ?? []).find(
          (d) => d.formality_id === f.id,
        )?.version;
        const missing =
          (await supabase.rpc("formality_missing", { p_formality_id: f.id }))
            .data ?? [];
        formality = {
          id: f.id,
          status: f.status as FormalityStatus,
          reopened: f.reopened,
          partialReason: f.partial_reason,
          submissionProof: f.submission_proof,
          submittedAt: f.submitted_at,
          completionProof: f.completion_proof,
          completedAt: f.completed_at,
          externalId: f.external_id,
          submissionFileUrl: f.submission_file
            ? (urlOf.get(f.submission_file) ?? null)
            : null,
          completionFileUrl: f.completion_file
            ? (urlOf.get(f.completion_file) ?? null)
            : null,
          rejectedAt: f.rejected_at,
          rejectionReason: f.rejection_reason,
          values: Object.fromEntries(
            (values.data ?? [])
              .filter((v) => v.formality_id === f.id)
              .map((v) => [
                v.field_key,
                {
                  value: v.value,
                  source: v.source,
                  status: v.status as "validated" | "to_verify",
                },
              ]),
          ),
          missing,
          staleTitle: f.stale_title,
          documents: (documents.data ?? [])
            .filter((d) => d.formality_id === f.id)
            .map((d) => ({ version: d.version, at: d.created_at })),
          signatures: (signatures.data ?? [])
            .filter(
              (s) => s.formality_id === f.id && s.document_version === current,
            )
            .map((s) => ({
              id: s.id,
              signer: s.signer,
              role: s.role,
              status: s.status as "pending" | "signed",
              proof: s.proof,
              at: s.signed_at,
              via: (s.via as "link" | "other" | "house" | null) ?? null,
              signedOn: s.signed_on,
              onLink: s.contact_id !== null && linked.has(s.contact_id),
              contactId: s.contact_id,
              fileUrl: urlOf.get(s.id) ?? null,
              house: s.house,
              superseded: s.superseded_at !== null,
            })),
          replaced: replacedVersions(
            (signatures.data ?? []).filter(
              (s) =>
                s.formality_id === f.id &&
                current !== undefined &&
                s.document_version < current,
            ),
          ),
          canSignHouse: can(access, "validate"),
        };
      }
      const savedCreators = (values.data ?? []).find(
        (v) => v.formality_id === f?.id && v.field_key === "creators",
      );
      const since = savedCreators?.validated_at;
      const proposed =
        since && prefill.creators
          ? mergeParticipants(
              readCreators(savedCreators.value),
              readCreators(prefill.creators.value),
              (person, role) =>
                (credits.data ?? []).some(
                  (c) =>
                    c.master_id === m.id &&
                    c.created_at > since &&
                    QUALITY_OF_ROLE[c.role] === role &&
                    (c.contact_id
                      ? c.contact_id === person.contact_id
                      : [
                          person.pseudonym,
                          `${person.first_name} ${person.last_name}`.trim(),
                        ].includes(c.name)),
                ) ||
                (splits.get(m.id) ?? []).some(
                  (s) =>
                    s.confirmedAt > since &&
                    s.contactId === person.contact_id &&
                    Boolean(QUALITIES_OF_SPLIT_ROLE[s.role]?.includes(role)),
                ),
            )
          : null;
      return {
        masterId: m.id,
        title: m.title,
        prefill,
        proposed,
        titleArtists: (performers.data ?? [])
          .filter((p) => p.master_id === m.id)
          .flatMap((p) => (p.artist?.name ? [p.artist.name] : []))
          .join(", "),
        splitShares,
        borrowings: (clearances.data ?? [])
          .filter((c) => c.master_id === m.id)
          .map((c) => ({ work: c.work, status: c.status })),
        formality,
      };
    }),
  );
}

/**
 * The confirmed split of each title (Répartitions, branch 04), by master:
 * each line's contact, role and exact share. The bulletin's Phono shares
 * start from it (UX test of 09/10/2026: shares retyped right after the
 * split was confirmed), shown « à vérifier ». The latest version confirmed
 * by everyone, in any project of the title (as on the title's page,
 * lib/legal/splits/title-split.ts): a split confirmed for the EP serves
 * the single's bulletin.
 */
async function confirmedSplits(
  supabase: Awaited<ReturnType<typeof createClient>>,
  masterIds: string[],
): Promise<Map<string, Array<SplitShare & { confirmedAt: string }>>> {
  const { data: sheets } = await supabase
    .from("legal_split_sheets")
    .select("id, master_id")
    .in("master_id", masterIds);
  if (!sheets?.length) return new Map();
  const { data: versions } = await supabase
    .from("legal_split_versions")
    .select("id, sheet_id, proposed_at")
    .in(
      "sheet_id",
      sheets.map((s) => s.id),
    )
    .eq("status", "confirmed")
    .order("proposed_at", { ascending: false });
  const masterOfSheet = new Map(sheets.map((s) => [s.id, s.master_id]));
  // The latest confirmed version of each title.
  const latest = new Map<string, string>();
  for (const v of versions ?? []) {
    const master = masterOfSheet.get(v.sheet_id);
    if (master && !latest.has(master)) latest.set(master, v.id);
  }
  if (latest.size === 0) return new Map();
  const masterOfVersion = new Map(
    [...latest].map(([master, version]) => [version, master]),
  );
  const { data: entries } = await supabase
    .from("legal_split_entries")
    .select(
      "version_id, role, share, contact_id, house, name, position, represents",
    )
    .in("version_id", [...latest.values()]);
  const dateOf = new Map((versions ?? []).map((v) => [v.id, v.proposed_at]));
  const byMaster = new Map<
    string,
    Array<SplitShare & { confirmedAt: string }>
  >();
  for (const e of entries ?? []) {
    const master = masterOfVersion.get(e.version_id);
    const units = unitsOf(String(e.share));
    if (!master || units === null) continue;
    byMaster.set(master, [
      ...(byMaster.get(master) ?? []),
      {
        contactId: e.contact_id,
        name: e.name,
        position: e.position,
        represents: e.represents ?? [],
        role: e.role,
        share: exactShare(units).replace(",", "."),
        house: e.house,
        confirmedAt: dateOf.get(e.version_id) ?? "",
      },
    ]);
  }
  return byMaster;
}

/** The versions a newer one replaced, newest first, each with its signers
 * and whether they had signed: kept to read, never valid (JUR-03). */
function replacedVersions(
  rows: Array<{
    document_version: number;
    signer: string;
    status: string;
    superseded_at: string | null;
  }>,
): FormalityView["replaced"] {
  const byVersion = new Map<number, FormalityView["replaced"][number]>();
  for (const r of rows) {
    const v = byVersion.get(r.document_version) ?? {
      version: r.document_version,
      at: r.superseded_at,
      signers: [],
    };
    v.signers.push({ signer: r.signer, signed: r.status === "signed" });
    byVersion.set(r.document_version, v);
  }
  return [...byVersion.values()].sort((a, b) => b.version - a.version);
}
