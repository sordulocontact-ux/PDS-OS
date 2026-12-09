"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { OptionSelect } from "@/components/projects/option-select";
import { ToneCallout } from "@/components/ui/tone-callout";
import { centsToInput } from "@/lib/budget/types";
import type { Member } from "@/lib/framing/related";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import {
  addEquipment,
  updateEquipment,
} from "@/lib/production/preprod/actions-equipment";
import { EQUIPMENT_FORM_STATUSES } from "@/lib/production/preprod/equipment";
import {
  EQUIPMENT_SOURCES,
  equipmentSourceOf,
  EQUIPMENT_CATEGORIES,
  equipmentCategoryOf,
  type Equipment,
  type EquipmentSource,
} from "@/lib/production/preprod/types";
import type { NetworkOption } from "@/lib/production/sheet";

import { RecordFormHead } from "../record-form-head";
import { EquipmentRentalFields } from "./equipment-rental-fields";
import { holderItems, holderValue } from "./holder-items";

const fr = { productionPreprod };

const t = fr.productionPreprod.equipment;

/**
 * « Ajouter un article » / « Saisir depuis ce devis » / « Modifier »: what
 * the quote says or what is needed. A line read from a quote starts « À
 * vérifier » and keeps that state until « Marquer vérifiée »; its state
 * otherwise is the person's choice — nothing is booked by being listed.
 */
export function EquipmentForm({
  projectId,
  sheetId,
  item,
  quoteFileId,
  members,
  contacts,
  onDone,
}: {
  projectId: string;
  sheetId: string;
  item: Equipment | null;
  // Set when the line is read from a quote or capture.
  quoteFileId: string | null;
  members: Member[];
  contacts: NetworkOption[];
  onDone: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(
    onDone,
    item ? t.updated : t.added,
  );
  const [source, setSource] = useState<EquipmentSource>(
    item?.source ?? "rental",
  );
  const toVerify = quoteFileId !== null || item?.status === "to_verify";
  const id = item ? `equipment-${item.id}` : "equipment-new";

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const text = (key: string) => String(data.get(key) ?? "");
        const values = {
          projectId,
          category: equipmentCategoryOf(data.get("category")),
          label: text("label"),
          quantity: text("quantity"),
          supplierContactId: text("supplierContactId"),
          supplierName: text("supplierName"),
          price: text("price"),
          periodStart: text("periodStart"),
          periodEnd: text("periodEnd"),
          deposit: text("deposit"),
          returnTerms: text("returnTerms"),
          status: text("status") || "need",
          returnHolder: text("returnHolder"),
          returnDue: text("returnDue"),
          incidentNote: text("incidentNote"),
          note: text("note"),
          source: equipmentSourceOf(data.get("source")),
          receivedQuantity: text("receivedQuantity"),
          quoteFileId: quoteFileId ?? undefined,
        };
        run(() =>
          item
            ? updateEquipment({ ...values, equipmentId: item.id })
            : addEquipment({ ...values, sheetId }),
        );
      }}
    >
      {toVerify && <ToneCallout tone="warning">{t.fromQuoteNote}</ToneCallout>}
      <RecordFormHead
        idPrefix={id}
        nameLabel={t.fields.label}
        defaultName={item?.label}
        amountName="price"
        amountLabel={t.fields.price}
        defaultAmount={
          item?.priceCents == null ? "" : centsToInput(item.priceCents)
        }
      />
      <FormRows>
        <OptionSelect
          id={`${id}-category`}
          name="category"
          label={t.fields.category}
          required
          items={Object.fromEntries(
            EQUIPMENT_CATEGORIES.map((c) => [c, t.categories[c]]),
          )}
          defaultValue={item?.category ?? "image"}
        />
        <Field
          id={`${id}-quantity`}
          name="quantity"
          type="number"
          min={1}
          max={1000}
          label={t.fields.quantity}
          defaultValue={item?.quantity ?? ""}
        />
        <EquipmentRentalFields id={id} item={item} contacts={contacts} />
        {!toVerify && (
          <OptionSelect
            id={`${id}-status`}
            name="status"
            label={t.fields.status}
            required
            items={Object.fromEntries(
              EQUIPMENT_FORM_STATUSES.map((s) => [s, t.statuses[s]]),
            )}
            defaultValue={item?.status ?? "need"}
          />
        )}
        <FormMore
          items={[
            {
              key: "source",
              label: t.fields.source,
              filled: source !== "rental",
              content: (
                <ChipChoice
                  name="source"
                  legend={t.fields.source}
                  options={EQUIPMENT_SOURCES.map((s) => ({
                    value: s,
                    label: t.sources[s],
                  }))}
                  value={source}
                  onChange={(next) => setSource(next ?? "rental")}
                />
              ),
            },
            {
              key: "received",
              label: t.fields.receivedQuantity,
              filled: item?.receivedQuantity != null,
              content: (
                <Field
                  id={`${id}-received`}
                  name="receivedQuantity"
                  type="number"
                  min={0}
                  max={1000}
                  label={t.fields.receivedQuantity}
                  defaultValue={item?.receivedQuantity ?? ""}
                />
              ),
            },
            {
              key: "deposit",
              label: t.fields.deposit,
              filled: item?.depositCents != null,
              content: (
                <Field
                  id={`${id}-deposit`}
                  name="deposit"
                  label={t.fields.deposit}
                  suffix="€"
                  inputMode="decimal"
                  defaultValue={
                    item?.depositCents == null
                      ? ""
                      : centsToInput(item.depositCents)
                  }
                />
              ),
            },
            {
              key: "return",
              label: t.more.return,
              filled: Boolean(
                item?.returnHolder || item?.returnDue || item?.returnTerms,
              ),
              content: (
                <>
                  <OptionSelect
                    id={`${id}-return-holder`}
                    name="returnHolder"
                    label={t.fields.returnHolder}
                    items={holderItems(members, contacts)}
                    defaultValue={holderValue(item?.returnHolder ?? null)}
                  />
                  <Field
                    id={`${id}-return-due`}
                    name="returnDue"
                    type="date"
                    label={t.fields.returnDue}
                    defaultValue={item?.returnDue ?? ""}
                  />
                  <TextareaField
                    id={`${id}-terms`}
                    name="returnTerms"
                    label={t.fields.returnTerms}
                    rows={2}
                    maxLength={1000}
                    defaultValue={item?.returnTerms ?? ""}
                  />
                </>
              ),
            },
            {
              key: "incident",
              label: t.fields.incident,
              filled: Boolean(item?.incidentNote),
              content: (
                <TextareaField
                  id={`${id}-incident`}
                  name="incidentNote"
                  label={t.fields.incident}
                  rows={2}
                  maxLength={1000}
                  defaultValue={item?.incidentNote ?? ""}
                />
              ),
            },
            {
              key: "note",
              label: t.fields.note,
              filled: Boolean(item?.note),
              content: (
                <TextareaField
                  id={`${id}-note`}
                  name="note"
                  label={t.fields.note}
                  rows={2}
                  maxLength={1000}
                  defaultValue={item?.note ?? ""}
                />
              ),
            },
          ]}
        />
      </FormRows>
      <FormMessage kind="error">{error}</FormMessage>
      <DialogFormActions
        pending={pending}
        submitLabel={fr.productionPreprod.save}
        onCancel={onDone}
      />
    </form>
  );
}
