import "server-only";

import { loadSonsConfirmation } from "@/lib/legal/confirmation/sons-queries";
import { legalJourneyContext } from "@/lib/legal/journey-context";

/** A project of its own's main artist with no agreement yet. */
export type LeadLine = {
  personKey: string;
  name: string;
  role: string;
  // Their Réseau contact (else: to add to the Réseau first).
  contactId: string | null;
  artistId: string | null;
};

/**
 * The main artists of a project of its own whose dossier was confirmed
 * before 04/12/2026 (CONTEXTE § 10, 10 g; « Lumière froide », « Minuit
 * pile »): they had no card at the Confirmation, so no agreement and no
 * démarche. « Accords » proposes their contract on a card (« Ajouter son
 * contrat au plan ») — nothing is added by itself (CODER.md, 05/12/2026).
 * None for a collective (its main artist has no agreement) nor before the
 * Confirmation (their card is chosen there).
 */
export async function loadLeadLines(projectId: string): Promise<LeadLine[]> {
  const ctx = await legalJourneyContext(projectId);
  if (ctx.project.collective) return [];
  const confirmed = ctx.steps.find((s) => s.key === "confirmation");
  if (confirmed?.status !== "done" || ctx.plan.state !== "launched") return [];
  const view = await loadSonsConfirmation(projectId);
  const seen = new Set<string>();
  const out: LeadLine[] = [];
  for (const line of view.cards.flatMap((card) => card.lines)) {
    const contactId = line.addContact ?? null;
    const artistId = line.state.kind === "network" ? line.state.artistId : null;
    if ((!contactId && !artistId) || seen.has(line.personKey)) continue;
    seen.add(line.personKey);
    out.push({
      personKey: line.personKey,
      name: line.name,
      role: line.role,
      contactId,
      artistId,
    });
  }
  return out;
}
