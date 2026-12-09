import { AgencyFile } from "@/components/activations/agency/agency-file";
import { AgencyReports } from "@/components/activations/agency/agency-reports";
import type { ActivationFiche } from "@/lib/activations/fiche";
import type { ActivationPeople } from "@/lib/activations/people";
import type { Access } from "@/lib/auth/access";
import { activationJourney } from "@/lib/i18n/fr/activation-journey";

import { InfluenceBlock } from "./influence-block";
import { PressBlock } from "./press-block";
import { PressFraming } from "./press-framing";

const fr = { activationJourney };

const t = fr.activationJourney.pressBlock;

/**
 * The module of the open activation, in its page (proto: one page, no
 * tabs): influence in house, RP in house, or the agency's file (influence
 * or RP); nothing for a content, an event or another action.
 */
export async function ActivationModule({
  fiche,
  access,
  people,
  briefVersion,
  part,
}: {
  fiche: ActivationFiche;
  access: Access;
  people: ActivationPeople;
  briefVersion: number | null;
  // In a point of its action: what this point shows of the module (the
  // press in house splits Préparer / Lancer / Mesurer; lot 6).
  part?: "prepare" | "launch" | "measure";
}) {
  const a = fiche.activation;
  if (a.kind !== "influence" && a.kind !== "press") return null;
  if (a.mode === "internal")
    return a.kind === "influence" ? (
      <InfluenceBlock
        fiche={fiche}
        access={access}
        people={people}
        briefVersion={briefVersion}
      />
    ) : (
      <PressBlock fiche={fiche} access={access} part={part} />
    );
  return (
    <section
      id="module"
      className="flex scroll-mt-5 flex-col gap-3 border-t border-[color:var(--border-hairline)] pt-4"
    >
      <h3 className="font-semibold">
        {a.kind === "press" ? t.agency : t.agencyInfluence}
      </h3>
      {a.kind === "press" && <PressFraming fiche={fiche} />}
      {part !== "measure" && <AgencyFile fiche={fiche} access={access} />}
      {(part === "measure" || !part) && (
        <AgencyReports fiche={fiche} access={access} />
      )}
    </section>
  );
}
