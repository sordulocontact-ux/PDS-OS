import "server-only";

import { can } from "@/lib/auth/access";
import { demarcheSteps, type Demarche } from "@/lib/legal/demarches/build";
import { readInventoryRows } from "@/lib/legal/inventory-rows";
import { CREATOR_ROLES } from "@/lib/legal/plan/proposal-titles";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { legalClearanceRows } from "@/lib/legal/shared-rows";
import {
  layoutByTitle,
  legalTitlesOf,
  titleContractsStep,
  titlePendingSteps,
  type DemarcheAnchor,
  type TitleLayout,
} from "@/lib/legal/title-groups";
import {
  legalProjectTitles,
  loadAwaitingAgreements,
  loadTitleContractNeeds,
} from "@/lib/legal/title-contracts";
import { awaitingOnTitle } from "@/lib/legal/title-contracts-rules";
import { trackedCache } from "@/lib/projects/live-deps";
import { createClient } from "@/lib/supabase/server";

/**
 * The Juridique's journey of a collective, one group per title
 * (lib/legal/title-groups.ts), for the spine and the head of its steps;
 * null for any other project (its journey stays as legalJourney built it).
 * Read with the viewer's session, once per render: the project's titles
 * and their guests, its borrowings' masters, and the artist page each guest
 * is linked to in the Réseau (network_contacts.artist_id, ids only: no
 * contact is shown from here). Each live title's group starts with its
 * contracts (« Contrats du titre », § 3.4 of Ibé's 18/11), which says « En
 * attente de l'accord » of its guests while it lasts (§ 3.5).
 */
export const legalTitleLayout = trackedCache(
  async (projectId: string): Promise<TitleLayout | null> => {
    const ctx = await legalJourneyContext(projectId);
    if (!ctx.project.collective) return null;
    const [titles, clearances, needs, awaiting, rows] = await Promise.all([
      legalProjectTitles(projectId),
      legalClearanceRows(projectId),
      loadTitleContractNeeds(projectId),
      loadAwaitingAgreements(projectId),
      // The titles' credits (memoised per request, the plan reads them).
      readInventoryRows(
        projectId,
        ctx.project.masters,
        can(ctx.access, "manage_catalog"),
      ),
    ]);
    // A title with a composer, an author or an arranger: its split and its
    // SACEM can be proposed.
    const credited = (masterId: string | null) =>
      Boolean(masterId) &&
      (rows.creditsOf.get(masterId ?? "") ?? []).some((c) =>
        CREATOR_ROLES.includes(c.role),
      );
    // The project's owner acts on a title's own steps.
    const owner = ctx.project.ownerPersonId
      ? {
          name: ctx.project.ownerName ?? "—",
          viewer: ctx.project.ownerPersonId === ctx.access.personId,
          viaLink: false,
        }
      : null;
    const added = new Set(
      ctx.tracking.state === "tracking" ? ctx.tracking.addedMasters : [],
    );
    if (clearances.error)
      console.error("legalTitleLayout clearances:", clearances.error.message);
    const legalTitles = legalTitlesOf(
      titles,
      ctx.project.masters.map((m) => m.id),
    );
    const guests = [
      ...new Set(legalTitles.flatMap((title) => title.guestArtistIds)),
    ];
    const artistsOf = new Map<string, string[]>();
    if (guests.length > 0) {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("network_contacts")
        .select("id, artist_id")
        .in("artist_id", guests);
      if (error) console.error("legalTitleLayout contacts:", error.message);
      for (const row of data ?? [])
        if (row.artist_id)
          artistsOf.set(row.id, [
            ...(artistsOf.get(row.id) ?? []),
            row.artist_id,
          ]);
    }
    const masterOfClearance = new Map(
      (clearances.data ?? []).map((c) => [c.id, c.master_id]),
    );
    // Each step of a démarche (a person's fiche and agreement) goes where
    // the démarche goes.
    const anchors = ctx.demarches.flatMap((d) =>
      demarcheSteps(d).map((step): DemarcheAnchor => ({
        key: step.key,
        kind: d.kind,
        masterId:
          d.kind === "split" || d.kind === "sacem"
            ? d.ref
            : d.kind === "clearance"
              ? (masterOfClearance.get(d.ref) ?? null)
              : null,
        artistIds:
          d.kind === "person" ? personArtists(d, ctx.forms, artistsOf) : [],
      })),
    );
    const extra = Object.fromEntries(
      legalTitles
        .filter((title) => !title.abandoned)
        .map((title) => [
          title.id,
          [
            titleContractsStep(
              projectId,
              title,
              needs.get(title.id) ?? { confirmed: false, kinds: [] },
              awaitingOnTitle(awaiting.guests, title.id),
              owner,
            ),
            ...titlePendingSteps(projectId, title, {
              credited: credited(title.masterId),
              added: Boolean(title.masterId && added.has(title.masterId)),
              owner,
            }),
          ],
        ]),
    );
    return layoutByTitle({
      projectId,
      steps: ctx.steps,
      anchors,
      titles: legalTitles,
      extra,
      owner,
    });
  },
);

/** The artist pages a person of the Juridique is known as: their key
 * (`artist:<id>`, a guest not in the Réseau yet), their fiche's artist, the
 * artist their contact is linked to. */
function personArtists(
  d: Demarche,
  forms: Array<{
    key: string;
    contactId: string | null;
    artistId: string | null;
  }>,
  artistsOf: Map<string, string[]>,
): string[] {
  const form = forms.find((f) => f.key === d.ref);
  const contactId =
    form?.contactId ??
    (d.ref.startsWith("contact:") ? d.ref.slice("contact:".length) : null);
  return [
    ...(d.ref.startsWith("artist:") ? [d.ref.slice("artist:".length)] : []),
    ...(form?.artistId ? [form.artistId] : []),
    ...(contactId ? (artistsOf.get(contactId) ?? []) : []),
  ];
}
