import "server-only";

import type { ContributorRole } from "@/lib/catalog/master/rules";
import type { InventoryRows } from "@/lib/legal/inventory-rows";
import { createClient } from "@/lib/supabase/server";

// What the people of a title declared on their validated fiche de
// renseignements: « auteur », « compositeur », « arrangeur », their IPI, and
// that they have no publisher. Proposals only, a person confirms them; never
// a part. Read with the viewer's session.

const CREDIT_OF: Record<string, ContributorRole> = {
  author: "lyricist",
  composer: "composer",
  arranger: "arranger",
};

// A fiche says there is no publisher by its box (`no_publisher`). Older ones
// only have free text: only these words say there is none.
export const NO_PUBLISHER =
  /^(aucun( éditeur)?|non|néant|pas d['’ ]éditeur|sans( éditeur)?|-|—)\.?$/i;

export type DeclaredCreator = {
  contactId: string;
  name: string;
  roles: ContributorRole[];
  ipi: string | null;
};

export async function loadDeclared(projectId: string, rows: InventoryRows) {
  const byTitle = new Map<string, DeclaredCreator[]>();
  const noPublisher = new Set<string>();
  const supabase = await createClient();
  const forms = await supabase
    .from("legal_forms")
    .select("id, contact_id")
    .eq("project_id", projectId)
    .eq("status", "complete")
    .order("created_at", { ascending: false });
  if (forms.error) console.error("loadDeclared forms:", forms.error.message);
  const formIds = (forms.data ?? []).map((f) => f.id);
  if (formIds.length === 0) return { byTitle, noPublisher };
  const submissions = await supabase
    .from("legal_form_submissions")
    .select("contact_id, roles, person")
    .in("form_id", formIds)
    .order("created_at", { ascending: false });
  if (submissions.error)
    console.error("loadDeclared submissions:", submissions.error.message);

  // The latest fiche of each person.
  const fiches = new Map<string, { roles: ContributorRole[]; ipi: string }>();
  for (const s of submissions.data ?? []) {
    if (!s.contact_id || fiches.has(s.contact_id)) continue;
    const person = (s.person ?? {}) as Record<string, unknown>;
    const text = (key: string) => String(person[key] ?? "").trim();
    fiches.set(s.contact_id, {
      roles: (s.roles ?? []).flatMap((r) => CREDIT_OF[r] ?? []),
      ipi: text("ipi_coad"),
    });
    if (text("no_publisher") === "yes" || NO_PUBLISHER.test(text("publisher")))
      noPublisher.add(s.contact_id);
  }

  for (const master of rows.titles) {
    // Who is on the title: credited, or performing through their artist page.
    const onTitle = [
      ...(rows.creditsOf.get(master.id) ?? []).flatMap((c) =>
        c.contactId ? [{ id: c.contactId, name: c.name }] : [],
      ),
      ...(rows.performersOf.get(master.id) ?? []).flatMap(
        (p) => (p.artistId && rows.network.byArtist.get(p.artistId)) || [],
      ),
    ];
    const mine = new Map<string, DeclaredCreator>();
    for (const { id, name } of onTitle) {
      const fiche = fiches.get(id);
      if (fiche?.roles.length)
        mine.set(id, {
          contactId: id,
          name,
          roles: fiche.roles,
          ipi: fiche.ipi || null,
        });
    }
    byTitle.set(master.id, [...mine.values()]);
  }
  return { byTitle, noPublisher };
}
