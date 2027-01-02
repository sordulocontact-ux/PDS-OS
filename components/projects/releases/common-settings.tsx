"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import { CheckList } from "@/components/ui/check-list";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { countryItems } from "@/lib/catalog/countries";
import { saveCommonSettings } from "@/lib/distribution/common-settings-actions";
import type { CommonSettings } from "@/lib/distribution/common-settings-queries";
import {
  PRICE_TIERS,
  TERRITORY_MODES,
  type TerritoryMode,
} from "@/lib/distribution/dossier";
import { collectiveReleases } from "@/lib/i18n/fr/collective-releases";
import { distribution } from "@/lib/i18n/fr/distribution";

const fr = { collectiveReleases, distribution };
const t = fr.collectiveReleases.common;
const d = fr.distribution.dossier;

const yesNo = { yes: t.yes, no: t.no };
const asYesNo = (value: boolean | null) =>
  value === null ? null : value ? "yes" : "no";

/** « Réglages communs »: what the releases not sent yet share, said once. */
export function SettingsForm({
  projectId,
  settings,
  canEditRights,
  onDone,
}: {
  projectId: string;
  settings: CommonSettings;
  canEditRights: boolean;
  onDone: () => void;
}) {
  const [chosen, setChosen] = useState(settings.releases.map((r) => r.id));
  const [mode, setMode] = useState<string>(settings.territoryMode ?? "");
  const [preorder, setPreorder] = useState(asYesNo(settings.preorder));
  const [prelisten, setPrelisten] = useState(asYesNo(settings.prelisten));
  const { pending, error, run } = useWriteSubmit(onDone, t.submit);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const text = (name: string) => String(data.get(name) ?? "").trim();
        const some = <T extends string>(
          name: string,
          values: readonly T[],
        ): T | undefined => values.find((v) => v === text(name));
        const territoryMode = some("territoryMode", TERRITORY_MODES);
        run(() =>
          saveCommonSettings({
            projectId,
            releaseIds: chosen,
            territoryMode,
            territories:
              territoryMode && territoryMode !== "world"
                ? JSON.parse(text("territories") || "[]")
                : undefined,
            preorder: some("preorder", ["yes", "no"]),
            preorderOn: text("preorderOn") || undefined,
            prelisten: some("prelisten", ["yes", "no"]),
            prelistenOn: text("prelistenOn") || undefined,
            priceTier: some("priceTier", PRICE_TIERS),
            holder: text("holder") || undefined,
            year: text("year") || undefined,
          }),
        );
      }}
    >
      <CheckList
        label={t.search}
        noResult={t.noResult}
        options={settings.releases}
        value={chosen}
        onChange={setChosen}
      />
      <OptionSelect
        name="territoryMode"
        label={t.territories}
        placeholder={t.unchanged}
        items={Object.fromEntries(
          TERRITORY_MODES.map((m) => [m, d.territoryModes[m]]),
        )}
        defaultValue={settings.territoryMode}
        onValueChange={setMode}
      />
      {mode && mode !== ("world" satisfies TerritoryMode) && (
        <OptionSelect
          multiple
          name="territories"
          label={t.countries}
          items={countryItems()}
          defaultValue={settings.territories}
          required
        />
      )}
      <OptionSelect
        name="preorder"
        label={t.preorder}
        placeholder={t.unchanged}
        items={yesNo}
        defaultValue={preorder}
        onValueChange={(v) => setPreorder(v === "yes" ? "yes" : "no")}
      />
      {preorder === "yes" && (
        <Field
          id="common-preorder-on"
          name="preorderOn"
          type="date"
          label={t.preorderOn}
          defaultValue={settings.preorderOn ?? ""}
        />
      )}
      <OptionSelect
        name="prelisten"
        label={t.prelisten}
        placeholder={t.unchanged}
        items={yesNo}
        defaultValue={prelisten}
        onValueChange={(v) => setPrelisten(v === "yes" ? "yes" : "no")}
      />
      {prelisten === "yes" && (
        <Field
          id="common-prelisten-on"
          name="prelistenOn"
          type="date"
          label={t.prelistenOn}
          defaultValue={settings.prelistenOn ?? ""}
        />
      )}
      <OptionSelect
        name="priceTier"
        label={t.priceTier}
        placeholder={t.unchanged}
        items={Object.fromEntries(PRICE_TIERS.map((x) => [x, d.priceTiers[x]]))}
        defaultValue={settings.priceTier}
      />
      {canEditRights && (
        <div className="flex gap-3">
          <Field
            id="common-holder"
            name="holder"
            label={t.holder}
            maxLength={200}
            defaultValue={settings.holder ?? ""}
          />
          <Field
            id="common-year"
            name="year"
            label={t.year}
            inputMode="numeric"
            maxLength={4}
            defaultValue={settings.year ?? ""}
          />
        </div>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        onCancel={onDone}
      />
    </form>
  );
}
