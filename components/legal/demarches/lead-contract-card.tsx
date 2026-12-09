"use client";

import { useTransition } from "react";

import { PersonCard } from "@/components/legal/sons/person-card";
import { usePublishResult } from "@/components/shell/module/result-banner";
import { AddToNetworkButton } from "@/components/network/add-to-network-button";
import { toast } from "@/components/ui/toast";
import { journey } from "@/lib/i18n/fr/journey";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { addLeadContract } from "@/lib/legal/lead-contract-actions";
import type { LeadLine } from "@/lib/legal/lead-contracts";
import { lowerFirst } from "@/lib/ui/journey";

const fr = { journey, legalCollective, legalDemarches };

/**
 * The main artist of a dossier confirmed before 04/12/2026, who has no
 * agreement (lib/legal/lead-contracts.ts): their card proposes « Ajouter
 * son contrat au plan » in the viewer's blue, the whole card the button
 * (CODER.md: proposed, never added by itself). Not in the Réseau yet: « À
 * ajouter au Réseau », with the button for whom may (their contract needs
 * their fiche). `canAct`: the project's owner; anyone else reads it.
 */
export function LeadContractCard({
  projectId,
  line,
  canAct,
  owner,
  canAddToNetwork,
}: {
  projectId: string;
  line: LeadLine;
  canAct: boolean;
  // The project's owner, whom anyone else reads it waits for.
  owner: string;
  canAddToNetwork: boolean;
}) {
  const t = fr.legalDemarches.cards;
  const [pending, start] = useTransition();
  const publish = usePublishResult();
  const sub = line.role || t.leadRole;
  if (!line.contactId)
    return (
      <PersonCard
        name={line.name}
        sub={sub}
        text={t.leadToNetwork}
        note={
          canAddToNetwork && line.artistId ? (
            <span className="pt-1">
              <AddToNetworkButton
                action={{
                  kind: "add_to_network",
                  name: line.name,
                  roles: ["artist"],
                  links: [],
                  artistId: line.artistId,
                }}
              />
            </span>
          ) : undefined
        }
      />
    );
  if (!canAct)
    return (
      <PersonCard
        name={line.name}
        sub={sub}
        text={`${fr.journey.now.waitFor(owner)}${fr.journey.now.waitingOn(lowerFirst(t.leadAdd))}`}
      />
    );
  return (
    <PersonCard
      name={line.name}
      sub={sub}
      actionLabel={t.leadAdd}
      onClick={() =>
        !pending &&
        start(async () => {
          const result = await addLeadContract(projectId, line.personKey);
          if (!result.ok) return void toast.error(result.error);
          publish(result);
        })
      }
      text={
        <span
          aria-busy={pending || undefined}
          className="text-[color:var(--selection)]"
        >
          {fr.legalCollective.list.line(fr.legalCollective.list.me, t.leadAdd)}
        </span>
      }
    />
  );
}
