import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { contractStateOf, todayInParis } from "@/lib/contracts/types";
import { mergePeopleFacts } from "@/lib/legal/inventory-people";
import { readInventoryRows } from "@/lib/legal/inventory-rows";
import {
  abandonedMasterIds,
  legalClearanceRows,
} from "@/lib/legal/shared-rows";
import { splitStates, type SplitState } from "@/lib/legal/splits/queries";
import { unlinkedCreditsByName } from "@/lib/facts/credit-contact";
import { isMainArtist, mainArtistOf } from "@/lib/legal/main-artist";
import { mainArtistFact, peopleFacts } from "@/lib/legal/people-facts";
import { agreementFacts, flagFacts } from "@/lib/legal/project-facts";
import {
  declarationFacts,
  splitFacts,
  titleFacts,
  titleRow,
  type InventoryMaster,
} from "@/lib/legal/title-facts";
import {
  countFacts,
  type LegalFact,
  type LegalInventory,
  type LegalSection,
  type LegalSectionKey,
} from "@/lib/legal/types";

/**
 * The État des lieux of a project, ready to display: one section per legal
 * area, every fact classified by code. Splits appear only for a viewer who
 * may read them (manage_catalog).
 */
export async function loadLegalInventory(
  project: {
    id: string;
    masters: Array<{ id: string; artists: string }>;
    // A collective's main artist: said once in Personnes (main-artist.ts).
    collective?: boolean;
    artistId?: string | null;
    artistName?: string | null;
  },
  access: Access,
): Promise<LegalInventory> {
  // manage_catalog reads the splits and writes everything of a title
  // (credits, shares, rights, declarations). The database checks it again.
  const readSplits = can(access, "manage_catalog");
  const canEditCatalog = readSplits;
  const [allRows, splitOf, clearances, abandoned] = await Promise.all([
    readInventoryRows(project.id, project.masters, readSplits),
    readSplits
      ? splitStates(project.id)
      : Promise.resolve(new Map<string, SplitState>()),
    // Counted from the project's clearances, read once per render.
    legalClearanceRows(project.id),
    abandonedMasterIds(project.id),
  ]);
  // A collective's abandoned titles ask nothing more: out of what is to do
  // and of the counts (as the borrowings and the fiches).
  const rows = {
    ...allRows,
    titles: allRows.titles.filter((master) => !abandoned.has(master.id)),
  };
  // The borrowings the project follows: where a Cadrage constraint goes.
  const borrowings = (clearances.data ?? []).filter(
    (c) => c.status !== "abandoned",
  ).length;
  const today = todayInParis(new Date());
  // What proves the rights of a complete split (JUR-01): a signed contract
  // still in force.
  const signedPartyIds = new Set(
    rows.contracts
      .filter((c) => contractStateOf(c, today) === "signed")
      .flatMap((c) => c.partyIds),
  );
  const titles = rows.titles.map(titleRow);

  const perTitle = (build: (master: InventoryMaster) => LegalFact[]) =>
    rows.titles.flatMap(build);
  const section = (key: LegalSectionKey, facts: LegalFact[]): LegalSection => {
    const failed = rows.failed[key] ?? false;
    return { key, facts: failed ? [] : facts, failed };
  };

  const sameName = unlinkedCreditsByName(
    [...rows.creditsOf].flatMap(([masterId, credits]) =>
      credits.map((credit) => ({ ...credit, masterId })),
    ),
  );

  // A collective's main artist, once for every title it is credited on.
  const main = mainArtistOf(project);
  const credited =
    main !== null &&
    rows.titles.some((master) =>
      (rows.performersOf.get(master.id) ?? []).some((p) =>
        isMainArtist(main, p),
      ),
    );

  const sections: LegalSection[] = [
    section(
      "titles",
      titles.flatMap((row) => titleFacts(row, canEditCatalog)),
    ),
    section("people", [
      ...(main && credited ? [mainArtistFact(main)] : []),
      ...mergePeopleFacts(
        rows.titles.map((master) => ({
          title: master.title,
          facts: peopleFacts(
            master,
            rows.performersOf.get(master.id) ?? [],
            rows.creditsOf.get(master.id) ?? [],
            rows.network,
            {
              addToNetwork: can(access, "manage_network"),
              link: canEditCatalog,
            },
            sameName,
            main,
          ),
        })),
      ),
    ]),
    ...(readSplits
      ? [
          section(
            "splits",
            perTitle((master) =>
              splitFacts(
                master,
                rows.splitsOf.get(master.id) ?? [],
                canEditCatalog,
                {
                  signedPartyIds,
                  publishing: splitOf.has(master.id)
                    ? {
                        confirmed:
                          splitOf.get(master.id)!.status === "confirmed",
                        since: splitOf.get(master.id)!.since,
                      }
                    : null,
                },
              ),
            ),
          ),
        ]
      : []),
    section("agreements", agreementFacts(rows.contracts, today)),
    section(
      "declarations",
      perTitle((master) =>
        declarationFacts(
          master,
          rows.filedOf.get(master.id) ?? new Map(),
          canEditCatalog,
        ),
      ),
    ),
    section("flags", flagFacts(project.id, rows.flags, borrowings)),
  ];

  return {
    sections,
    titles: rows.failed.titles ? [] : titles,
    projectId: project.id,
    canEditCatalog: canEditCatalog && titles.length > 0,
    canCreateContract: can(access, "manage_contracts"),
    declared: Object.fromEntries(
      rows.titles.map((master) => [
        master.id,
        [...(rows.filedOf.get(master.id)?.keys() ?? [])],
      ]),
    ),
    counts: countFacts(sections),
    projectContacts: rows.projectContacts,
  };
}
