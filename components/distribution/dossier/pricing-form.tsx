"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useEffect, useState } from "react";

import { useSaveParam } from "@/components/distribution/dossier/use-save-param";
import {
  dossierAnchor,
  useDossierError,
} from "@/components/distribution/dossier/dossier-try";
import { PricingYesNo } from "@/components/distribution/dossier/pricing-yes-no";
import { UpcRow } from "@/components/distribution/dossier/upc-row";
import { SettingsRow } from "@/components/settings/settings-row";
import { goToField } from "@/components/shell/journey/go-to-field";
import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { PersonSelect } from "@/components/ui/person-select";
import { PickList } from "@/components/ui/pick-list";
import { Rows } from "@/components/ui/rows";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { PRICE_TIERS, type PriceTier } from "@/lib/distribution/dossier";
import type { ParamsData } from "@/lib/distribution/params-view";
import { setDistributionValidator } from "@/lib/distribution/validation-actions";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.params;
const doc = fr.distributionJourney.doc;

type Extra = "notes" | "upc";
const EXTRA_IDS: Record<Extra, string> = {
  notes: "dossier-notes",
  upc: "dossier-upc",
};

/**
 * « Prix et dates » of the delivery file being prepared, every control in
 * sight and saved as it is filled (Sacha, 01/01/2027, as the Fiche of a
 * content): Précommande and Écoute en avant-première with their date, the
 * price tier, who validates; Notes pour la saisie and the UPC behind « + »
 * until they hold something. What is missing turns red in its row once a
 * sending was tried (`useDossierError`).
 */
export function PricingForm({ data }: { data: ParamsData }) {
  const [added, setAdded] = useState<Extra[]>([]);
  const last = added.at(-1);
  useEffect(() => {
    if (last) goToField(EXTRA_IDS[last]);
  }, [last]);
  const filled: Record<Extra, boolean> = {
    notes: Boolean(data.params.notes),
    upc: Boolean(data.upc),
  };
  const shown = (key: Extra) => filled[key] || added.includes(key);
  const waiting: { key: Extra; label: string }[] = [
    { key: "notes" as const, label: t.labels.notes },
    ...(data.upcEditable ? [{ key: "upc" as const, label: doc.upc }] : []),
  ].filter((x) => !shown(x.key));
  return (
    <div className="flex flex-col gap-3">
      <Rows>
        <PricingYesNo data={data} field="preorder" />
        <PricingYesNo data={data} field="prelisten" />
        <TierRow data={data} />
        <ValidatorRow data={data} />
        {shown("notes") && <NotesRow data={data} />}
        {shown("upc") && <UpcRow id={EXTRA_IDS.upc} data={data} />}
      </Rows>
      {waiting.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {waiting.map((x) => (
            <Button
              key={x.key}
              variant="outline"
              size="sm"
              className="border-dashed"
              onClick={() => setAdded((keys) => [...keys, x.key])}
            >
              <IconPlus aria-hidden className="size-3.5" />
              {x.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

function TierRow({ data }: { data: ParamsData }) {
  const error = useDossierError("param:priceTier");
  const save = useSaveParam(data, "priceTier");
  const errorId = "dossier-tier-error";
  return (
    <SettingsRow
      label={t.labels.priceTier}
      required
      error={save.error ?? error}
      errorId={errorId}
    >
      <div id={dossierAnchor("param:priceTier")}>
        <SegmentedControl<PriceTier>
          aria-label={t.labels.priceTier}
          aria-describedby={save.error || error ? errorId : undefined}
          value={data.params.priceTier}
          onChange={(tier) => tier && save.run({ priceTier: tier })}
          options={PRICE_TIERS.map((value) => ({
            value,
            label: fr.distribution.dossier.priceTiers[value],
          }))}
          className={
            save.pending
              ? "pointer-events-none opacity-60"
              : error
                ? "border-error"
                : undefined
          }
        />
      </div>
    </SettingsRow>
  );
}

function ValidatorRow({ data }: { data: ParamsData }) {
  const error = useDossierError("param:validator");
  const id = dossierAnchor("param:validator");
  const v = data.validator;
  return (
    <SettingsRow
      label={doc.validatorRole}
      htmlFor={`${id}-select`}
      required
      hint={
        v?.proposed ? (
          <FactSourceHint label={t.sources.validatorProposed} />
        ) : undefined
      }
      error={error}
      errorId={`${id}-error`}
    >
      <div id={id}>
        <PersonSelect
          id={`${id}-select`}
          value={v ? { name: v.name, sub: "" } : null}
          placeholder={doc.choose.validator}
          invalid={Boolean(error)}
          describedBy={error ? `${id}-error` : undefined}
        >
          {() => (
            <PickList
              groups={[
                {
                  options: data.validatorOptions.map((o) => ({
                    id: o.personId,
                    label: o.name,
                    avatar: { pictureUrl: null },
                  })),
                },
              ]}
              selectedId={v && !v.proposed ? v.personId : null}
              done={t.done.validator}
              onChoose={(personId) =>
                setDistributionValidator({
                  projectId: data.projectId,
                  releaseId: data.releaseId,
                  personId,
                })
              }
            />
          )}
        </PersonSelect>
      </div>
    </SettingsRow>
  );
}

function NotesRow({ data }: { data: ParamsData }) {
  const save = useSaveParam(data, "notes");
  return (
    <SettingsRow label={t.labels.notes} htmlFor={EXTRA_IDS.notes} stack>
      <SavedTextArea
        id={EXTRA_IDS.notes}
        label={t.labels.notes}
        value={data.params.notes ?? ""}
        placeholder={t.notesPlaceholder}
        doneMessage={t.done.notes}
        onSave={(notes) => save.write({ notes })}
      />
    </SettingsRow>
  );
}
