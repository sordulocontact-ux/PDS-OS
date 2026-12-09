import { PersonCard } from "@/components/legal/sons/person-card";
import { AddToNetworkButton } from "@/components/network/add-to-network-button";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";

const fr = { legalCollective };

/**
 * A project of its own's main artist at the Confirmation when they are not
 * in the Réseau yet (Sacha, 04/12/2026: their agreement is a card like
 * anyone else's, and a contract needs their fiche): « À ajouter au Réseau »
 * and, for whom may, « Ajouter au Réseau » on the card (the contact form,
 * filled with their name and linked to their artist page). Saved, the page
 * comes back with their card to choose. `error`: from the first try only;
 * the card then takes the focus (its button).
 */
export function AgreementNetworkCard({
  id,
  name,
  sub,
  artistId,
  canAdd,
  error,
}: {
  id: string;
  name: string;
  sub: string | null;
  artistId: string;
  canAdd: boolean;
  error: string | undefined;
}) {
  const t = fr.legalCollective.confirmation;
  const errorId = `${id}-error`;
  return (
    <div
      className="flex min-w-0 flex-col [&>*]:flex-1"
      data-missing={error ? "" : undefined}
    >
      <PersonCard
        id={id}
        name={name}
        sub={sub}
        text={error ? undefined : t.toNetwork}
        error={error}
        errorId={errorId}
        note={
          canAdd ? (
            <span className="pt-1">
              <AddToNetworkButton
                action={{
                  kind: "add_to_network",
                  name,
                  roles: ["artist"],
                  links: [],
                  artistId,
                }}
              />
            </span>
          ) : undefined
        }
      />
    </div>
  );
}
