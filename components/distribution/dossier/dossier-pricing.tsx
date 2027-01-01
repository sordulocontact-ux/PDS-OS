import { IconUser } from "nucleo-sharp-essential";

import { fieldIcon } from "@/components/distribution/dossier/field-icon";
import { PricingForm } from "@/components/distribution/dossier/pricing-form";
import { FactCard, FactCards, FactSlot } from "@/components/ui/fact-card";
import type { DossierSection } from "@/lib/distribution/delivery-file";
import type { ParamsData } from "@/lib/distribution/params-view";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const doc = fr.distributionJourney.doc;
const d = fr.distribution.dossier;

/**
 * « Prix et dates » of the delivery file: being prepared, a form whose
 * controls are in sight (`PricingForm`); once sent, it reads as the version
 * froze it.
 */
export function DossierPricing({
  sections,
  edit,
  params,
  validatorName,
}: {
  sections: DossierSection[];
  edit: boolean;
  params: ParamsData;
  validatorName: string | null;
}) {
  if (edit) return <PricingForm data={params} />;
  const fields = sections
    .filter((s) => s.key === "pricing" || s.key === "notes")
    .flatMap((s) => s.groups.flatMap((g) => g.fields))
    .filter(
      (f) => !(f.key === "notes" && (f.value === null || f.value === d.none)),
    );
  return (
    <FactCards>
      {fields.map((f) =>
        f.value === null ? (
          <FactSlot
            key={f.key}
            icon={fieldIcon(f.key)}
            label={f.label}
            actionText=""
            emptyLabel={d.missing}
          />
        ) : (
          <FactCard
            key={f.key}
            icon={fieldIcon(f.key)}
            label={f.label}
            value={f.value}
            prose={f.key === "notes"}
          />
        ),
      )}
      {validatorName && (
        <FactCard
          icon={IconUser}
          label={doc.validatorRole}
          value={validatorName}
        />
      )}
    </FactCards>
  );
}
