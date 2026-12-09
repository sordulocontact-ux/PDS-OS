import { AddPersonCard } from "@/components/legal/demarches/add-person-card";
import { LeadContractCard } from "@/components/legal/demarches/lead-contract-card";
import { can } from "@/lib/auth/access";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { loadLeadLines } from "@/lib/legal/lead-contracts";

const fr = { legalDemarches };

/**
 * The cards « Accords » adds after its people, for a project of its own at
 * rest (audit du Juridique du 04/12/2026, lot 3): the main artist of a
 * dossier confirmed before 04/12 who has no agreement (« Ajouter son
 * contrat au plan »), then « Ajouter une personne » (a studio, a lawyer,
 * without a credit) for the project's owner, who alone writes in a launched
 * project. A collective's sons have their people from their titles.
 */
export async function AccordsExtra({ projectId }: { projectId: string }) {
  const ctx = await legalJourneyContext(projectId);
  if (ctx.project.collective) return null;
  const owner =
    can(ctx.access, "manage_legal") &&
    (ctx.project.ownerPersonId === null ||
      ctx.project.ownerPersonId === ctx.access.personId);
  const leads = await loadLeadLines(projectId);
  return (
    <>
      {leads.map((line) => (
        <LeadContractCard
          key={line.personKey}
          projectId={projectId}
          line={line}
          canAct={owner}
          owner={ctx.project.ownerName ?? fr.legalDemarches.direction}
          canAddToNetwork={can(ctx.access, "manage_network")}
        />
      ))}
      {owner && <AddPersonCard projectId={projectId} />}
    </>
  );
}
