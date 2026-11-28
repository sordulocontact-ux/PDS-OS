"use client";

import { PartyChoice } from "@/components/framing/intel/party-choice";
import { PartyContract } from "@/components/framing/intel/party-contract";
import { PartyOwner } from "@/components/framing/intel/party-owner";
import type { LegalPartyLine } from "@/lib/framing/legal-parties";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";

const fr = { framingIntel };

/**
 * The card of one party, under the grid (PDS MIC 3, 02: « cartes pour
 * décider, grille pour lire »): an artist's contract (PartyContract), the
 * status of a party that is not an artist (PartyChoice), then who answers
 * for the dossier once it is decided.
 */
export function PartyCard({
  projectId,
  line,
  members,
  canDecide,
  onSaved,
}: {
  projectId: string;
  line: LegalPartyLine;
  members: Array<{ personId: string; name: string }>;
  canDecide: boolean;
  onSaved: () => void;
}) {
  const t = fr.framingIntel.parties;
  const decided =
    line.kind === "artist"
      ? line.decision !== null || line.agreement.kind === "agreement"
      : line.decision !== null;
  return (
    <section
      aria-label={t.card.title(line.name)}
      className="flex flex-col gap-4 rounded-lg border border-[color:var(--border-default)] p-4"
    >
      <header className="flex flex-col gap-0.5">
        <h3 className="text-body-md font-semibold">
          {t.card.title(line.name)}
        </h3>
        {line.titles.length > 0 && (
          <p className="text-caption text-[color:var(--text-secondary)]">
            {line.titles.join(" · ")}
          </p>
        )}
      </header>
      {line.kind === "artist" ? (
        <PartyContract
          projectId={projectId}
          line={line}
          canDecide={canDecide}
          onSaved={onSaved}
        />
      ) : (
        <PartyChoice projectId={projectId} line={line} />
      )}
      {decided && (
        <PartyOwner projectId={projectId} line={line} members={members} />
      )}
    </section>
  );
}
