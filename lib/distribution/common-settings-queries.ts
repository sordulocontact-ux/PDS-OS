import "server-only";

import type { TerritoryMode } from "@/lib/distribution/dossier";
import { createClient } from "@/lib/supabase/server";
import type { CollectiveRelease } from "@/lib/release/collective-rules";

/** What « Réglages communs » opens filled with: a value only when every
 * release not sent holds the same one. */
export type CommonSettings = {
  releases: Array<{ id: string; label: string }>;
  territoryMode: TerritoryMode | null;
  territories: string[];
  preorder: boolean | null;
  preorderOn: string | null;
  prelisten: boolean | null;
  prelistenOn: string | null;
  priceTier: string | null;
  holder: string | null;
  year: string | null;
};

function shared<T>(values: T[]): T | null {
  const [first] = values;
  const same = values.every((v) => JSON.stringify(v) === JSON.stringify(first));
  return same ? (first ?? null) : null;
}

export async function loadCommonSettings(
  projectId: string,
  releases: CollectiveRelease[],
): Promise<CommonSettings> {
  const open = releases.filter(
    (r) => !r.abandoned && r.distribution.key === "to_prepare",
  );
  const supabase = await createClient();
  const masterIds = open.flatMap((r) => (r.masterId ? [r.masterId] : []));
  const [dossiers, read] = await Promise.all([
    supabase
      .from("distribution_dossiers")
      .select(
        "release_id, territory_mode, territories, preorder, preorder_on, prelisten, prelisten_on, price_tier",
      )
      .eq("project_id", projectId),
    supabase
      .from("masters")
      .select("rights_holder, rights_year")
      .in("id", masterIds),
  ]);
  if (dossiers.error)
    console.error("loadCommonSettings:", dossiers.error.message);
  const rows = open.map((r) =>
    dossiers.data?.find((d) => d.release_id === r.id),
  );
  const masters = read.data ?? [];
  const mode = shared(rows.map((d) => d?.territory_mode ?? null));
  const year = shared(masters.map((m) => m.rights_year));
  return {
    releases: open.map((r) => ({ id: r.id, label: r.label })),
    territoryMode: mode as TerritoryMode | null,
    territories: shared(rows.map((d) => d?.territories ?? [])) ?? [],
    preorder: shared(rows.map((d) => d?.preorder ?? null)),
    preorderOn: shared(rows.map((d) => d?.preorder_on ?? null)),
    prelisten: shared(rows.map((d) => d?.prelisten ?? null)),
    prelistenOn: shared(rows.map((d) => d?.prelisten_on ?? null)),
    priceTier: shared(rows.map((d) => d?.price_tier ?? null)),
    holder: shared(masters.map((m) => m.rights_holder)),
    year: year === null ? null : String(year),
  };
}
