import { IconUser } from "nucleo-sharp-essential";

import { fieldIcon } from "@/components/distribution/dossier/field-icon";
import { ParamCard } from "@/components/distribution/dossier/param-card";
import { ParamYesNo } from "@/components/distribution/dossier/param-yes-no";
import { UpcCard } from "@/components/distribution/dossier/upc-card";
import { FactCard, FactCards, FactSlot } from "@/components/ui/fact-card";
import { FormMore } from "@/components/ui/form-more";
import type { DossierSection } from "@/lib/distribution/delivery-file";
import type { ParamsData } from "@/lib/distribution/params-view";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const doc = fr.distributionJourney.doc;
const d = fr.distribution.dossier;

/**
 * « Prix et dates » of the delivery file: Précommande and Écoute en
 * avant-première as Oui / Non lines, the price tier, the validator as a
 * person card; Notes pour la saisie and the UPC behind « + » until filled.
 * Being prepared, everything opens on place; once sent, it reads as the
 * version froze it.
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
  if (edit)
    return (
      <>
        <ParamYesNo data={params} />
        <FactCards>
          <ParamCard data={params} field="priceTier" />
          <ParamCard data={params} field="validator" hint={params.validator?.proposed ? fr.distributionJourney.params.sources.validatorProposed : null} />
        </FactCards>
        <FormMore
          items={[
            {
              key: "notes",
              label: fr.distributionJourney.params.labels.notes,
              filled: Boolean(params.params.notes),
              content: <ParamCard data={params} field="notes" startOpen={!params.params.notes} />,
            },
            ...(!params.upc && params.upcEditable
              ? [{ key: "upc", label: doc.upc, content: <UpcCard data={params} startOpen /> }]
              : []),
          ]}
        />
      </>
    );
  const fields = sections
    .filter((s) => s.key === "pricing" || s.key === "notes")
    .flatMap((s) => s.groups.flatMap((g) => g.fields))
    .filter((f) => !(f.key === "notes" && (f.value === null || f.value === d.none)));
  return (
    <FactCards>
      {fields.map((f) =>
        f.value === null ? (
          <FactSlot key={f.key} icon={fieldIcon(f.key)} label={f.label} actionText="" emptyLabel={d.missing} />
        ) : (
          <FactCard key={f.key} icon={fieldIcon(f.key)} label={f.label} value={f.value} prose={f.key === "notes"} />
        ),
      )}
      {validatorName && <FactCard icon={IconUser} label={doc.validatorRole} value={validatorName} />}
    </FactCards>
  );
}
