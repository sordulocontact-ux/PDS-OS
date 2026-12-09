"use client";

import { IconUnorderedList } from "nucleo-sharp-essential";
import { useState, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { PersonCard } from "@/components/legal/sons/person-card";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { addPlaylist } from "@/lib/activations/pitch/actions";
import {
  PLAYLIST_PLATFORMS,
  type PlaylistPlatform,
} from "@/lib/activations/pitch/model";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { activationPitch, dialogs };

const t = fr.activationPitch;

/** « Ajouter une playlist » (proto ptMesurer): its name, its platform, the
 * day it was added, its link; what is missing said once, after a try. */
export function AddPlaylistButton({
  projectId,
  activationId,
  today,
}: {
  projectId: string;
  activationId: string;
  today: string;
}) {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<PlaylistPlatform | null>(null);
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(
    () => setOpen(false),
    t.measure.added,
  );
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const addedOn = String(data.get("addedOn") ?? "");
    if (!name || !platform || !addedOn) return setMissing(true);
    setMissing(false);
    run(() =>
      addPlaylist({
        projectId,
        activationId,
        name,
        platform,
        addedOn,
        url: String(data.get("url") ?? "").trim(),
      }),
    );
  }
  return (
    <>
      <PersonCard
        name=""
        icon={<IconUnorderedList />}
        slot={t.measure.add}
        onClick={() => {
          setMissing(false);
          setOpen(true);
        }}
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.measure.addTitle}
        closeLabel={fr.dialogs.close}
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field name="name" label={t.measure.name} maxLength={200} required />
          <ChipChoice
            name="platform"
            legend={t.measure.platform}
            required
            options={PLAYLIST_PLATFORMS.map((p) => ({
              value: p,
              label: t.platforms[p],
            }))}
            value={platform}
            onChange={setPlatform}
          />
          <Field
            name="addedOn"
            type="date"
            label={t.measure.addedOn}
            defaultValue={today}
            required
          />
          <Field name="url" type="url" label={t.measure.link} placeholder="https://…" />
          {(missing || error) && (
            <FormMessage kind="error">
              {missing ? t.measure.missing : error}
            </FormMessage>
          )}
          <DialogFormActions
            pending={pending}
            submitLabel={t.measure.add}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </>
  );
}
