"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { OptionSelect } from "@/components/projects/option-select";
import { ChipChoice } from "@/components/ui/chip-choice";
import { FormRows } from "@/components/ui/form-row";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import {
  addCallItem,
  updateCallItem,
} from "@/lib/production/preprod/actions-items";
import {
  CALL_ITEM_KINDS,
  callItemKindOf,
  type CallItem,
  type CallItemKind,
} from "@/lib/production/preprod/types";

const fr = { productionPreprod };

const t = fr.productionPreprod.call;

/** « Noter un point » / « Modifier »: its topic, its nature, its wording. */
export function CallItemForm({
  projectId,
  sheetId,
  item,
  topics,
  onDone,
}: {
  projectId: string;
  // Set to add a point; null when editing `item`.
  sheetId: string | null;
  item: CallItem | null;
  topics: string[];
  onDone: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(
    onDone,
    item ? t.updated : t.added,
  );
  const [kind, setKind] = useState<CallItemKind>(item?.kind ?? "decision");
  const choices = [...new Set([...topics, ...(item ? [item.topic] : [])])];
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const values = {
          projectId,
          topic: String(data.get("topic") ?? ""),
          kind: callItemKindOf(data.get("kind")),
          body: String(data.get("body") ?? ""),
        };
        run(() =>
          item
            ? updateCallItem({ ...values, itemId: item.id })
            : addCallItem({ ...values, sheetId: sheetId ?? "" }),
        );
      }}
    >
      <FormRows>
        <OptionSelect
          id="call-item-topic"
          name="topic"
          label={t.topicField}
          required
          items={Object.fromEntries(choices.map((c) => [c, c]))}
          defaultValue={item?.topic ?? choices[0]}
        />
        <ChipChoice
          name="kind"
          legend={t.kindField}
          required
          options={CALL_ITEM_KINDS.map((k) => ({
            value: k,
            label: t.kinds[k],
          }))}
          value={kind}
          onChange={(next) => setKind(next ?? "decision")}
        />
        <TextareaField
          id="call-item-body"
          name="body"
          label={t.bodyField}
          required
          rows={3}
          maxLength={2000}
          defaultValue={item?.body ?? ""}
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
