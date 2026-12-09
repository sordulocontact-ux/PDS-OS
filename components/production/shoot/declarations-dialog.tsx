"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FormRows } from "@/components/ui/form-row";
import { FormDialog } from "@/components/ui/form-dialog";
import { productionShoot } from "@/lib/i18n/fr/production-shoot";
import type { Member } from "@/lib/framing/related";
import type { NetworkOption } from "@/lib/production/sheet";
import {
  HolderSelect,
  holderValue,
} from "@/components/production/holder-select";
import { DECLARATIONS, type ShootRecord } from "@/lib/production/shoot/rules";
import { saveShootDeclarations } from "@/lib/production/shoot/shoot-actions";

import { ShootFormActions } from "./shoot-form-actions";

const fr = { productionShoot };

const t = fr.productionShoot.files;

/** « Modifier » the three declarations and where the files are. Ticking is
 * a person's word: who and when are stamped by the database. */
export function DeclarationsDialog({
  projectId,
  sheetId,
  shoot,
  members,
  contacts,
}: {
  projectId: string;
  sheetId: string;
  shoot: ShootRecord;
  members: Member[];
  contacts: NetworkOption[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        {fr.productionShoot.edit}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.dialogTitle}
        closeLabel={fr.productionShoot.close}
      >
        <DeclarationsForm
          projectId={projectId}
          sheetId={sheetId}
          shoot={shoot}
          members={members}
          contacts={contacts}
          onDone={() => setOpen(false)}
        />
      </FormDialog>
    </>
  );
}

function DeclarationsForm({
  projectId,
  sheetId,
  shoot,
  members,
  contacts,
  onDone,
}: {
  projectId: string;
  sheetId: string;
  shoot: ShootRecord;
  members: Member[];
  contacts: NetworkOption[];
  onDone: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(onDone, t.done);
  const [rushes, setRushes] = useState(holderValue(shoot.rushesHolder));
  const [backup, setBackup] = useState(holderValue(shoot.backupHolder));

  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    run(() =>
      saveShootDeclarations({
        projectId,
        sheetId,
        videoRushes: data.has("video_rushes"),
        audioSources: data.has("audio_sources"),
        backupVerified: data.has("backup_verified"),
        otherMedia: data.has("other_media"),
        filesLocation: String(data.get("filesLocation") ?? ""),
        backupLocation: String(data.get("backupLocation") ?? ""),
        rushesHolder: rushes,
        backupHolder: backup,
      }),
    );
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        submit(event.currentTarget);
      }}
    >
      <FormRows>
        {DECLARATIONS.map((key) => (
          <CheckboxField
            key={key}
            name={key}
            label={t.declarations[key]}
            defaultChecked={shoot.declarations[key].done}
          />
        ))}
        <CheckboxField
          name="other_media"
          label={t.otherMedia}
          defaultChecked={shoot.otherMedia.done}
        />
        <HolderSelect
          id="shoot-rushes-holder"
          label={t.rushesHolder}
          noneLabel={t.holderNone}
          value={rushes}
          current={shoot.rushesHolder}
          members={members}
          contacts={contacts}
          onChange={setRushes}
        />
        <HolderSelect
          id="shoot-backup-holder"
          label={t.backupHolder}
          noneLabel={t.holderNone}
          value={backup}
          current={shoot.backupHolder}
          members={members}
          contacts={contacts}
          onChange={setBackup}
        />
        <Field
          id="shoot-files-location"
          name="filesLocation"
          label={t.location}
          autoComplete="off"
          maxLength={1000}
          placeholder={t.locationPlaceholder}
          defaultValue={shoot.filesLocation ?? ""}
        />
        <Field
          id="shoot-backup-location"
          name="backupLocation"
          label={t.backupLocation}
          autoComplete="off"
          maxLength={1000}
          placeholder={t.backupLocationPlaceholder}
          defaultValue={shoot.backupLocation ?? ""}
        />
      </FormRows>
      <ShootFormActions
        pending={pending}
        error={error}
        submitLabel={fr.productionShoot.save}
        onCancel={onDone}
      />
    </form>
  );
}
