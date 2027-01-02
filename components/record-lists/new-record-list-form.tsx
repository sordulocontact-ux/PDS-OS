"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  ListNameField,
  readListName,
} from "@/components/record-lists/list-name-field";
import { CheckList } from "@/components/ui/check-list";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { recordLists as t } from "@/lib/i18n/fr/record-lists";
import { createRecordList } from "@/lib/record-lists/actions";
import type { RecordListKind, RecordOption } from "@/lib/record-lists/types";
import { listHref } from "@/lib/record-lists/view";

/** « Nouvelle liste »: its name, its first records, shared or not. It opens
 * once made. */
export function NewRecordListForm({
  kind,
  options,
  onDone,
}: {
  kind: RecordListKind;
  options: RecordOption[];
  onDone: () => void;
}) {
  const router = useRouter();
  const [ids, setIds] = useState<string[]>([]);
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(onDone, t.form.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const name = readListName(form);
        setMissing(!name);
        if (!name) return;
        const shared = new FormData(form).get("shared") === "on";
        run(async () => {
          const result = await createRecordList({
            kind,
            name,
            shared,
            recordIds: ids,
          });
          if (result.ok) router.push(listHref(kind, result.id));
          return result;
        });
      }}
    >
      <ListNameField missing={missing} onFilled={() => setMissing(false)} />
      <CheckList
        label={t.pick.search[kind]}
        noResult={t.pick.none}
        options={options}
        value={ids}
        onChange={setIds}
      />
      <CheckboxField name="shared" label={t.form.share} />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.form.submit}
        onCancel={onDone}
      />
    </form>
  );
}
