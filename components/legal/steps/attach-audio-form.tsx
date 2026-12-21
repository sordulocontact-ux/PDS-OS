"use client";

import { IconVolumeUp } from "nucleo-sharp-essential";
import { useId, useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { PendingFiles } from "@/components/catalog/files/pending-files";
import { useCatalogUpload } from "@/components/catalog/files/use-catalog-upload";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { FileDropZone } from "@/components/ui/file-drop-zone";
import { FieldFrame } from "@/components/ui/form-layout";
import { Field } from "@/components/auth/field";
import { ToneCallout } from "@/components/ui/tone-callout";
import { readAudioDuration } from "@/lib/catalog/audio-duration";
import {
  AUDIO_ACCEPT,
  AUDIO_FORMAT_LIST,
  isAudioFile,
} from "@/lib/catalog/file-rules";
import {
  AUDIO_STATES,
  isAudioState,
  type AudioState,
} from "@/lib/catalog/title-rules";
import { catalog } from "@/lib/i18n/fr/catalog";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { masterPage } from "@/lib/i18n/fr/master-page";
import {
  renameProjectTitle,
  startTitleWork,
} from "@/lib/projects/title-actions";

const fr = { catalog, legalDemarches, masterPage };

/**
 * « Non, pas encore », on one screen (Sacha, 17/12/2026: « simplifier la vie
 * de l'utilisateur »): the name (optional, no « * »), the audio (required)
 * and its state, then one button that does all of it. Nothing opens on top
 * of the page and nothing navigates away: the result stays here, with
 * « Continuer » to the title's next step. A missing audio is said on the
 * field, at the click.
 */
export function AttachAudioForm({
  projectId,
  titleId,
  organizationId,
  onContinue,
}: {
  projectId: string;
  titleId: string;
  organizationId: string;
  onContinue: () => void;
}) {
  const t = fr.legalDemarches.attach;
  const a = fr.masterPage.audio;
  const audioErrorId = useId();
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [audioState, setAudioState] = useState<AudioState>("demo");
  const [fileError, setFileError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Set once the audio is in the Catalogue: the form becomes its recap.
  const [done, setDone] = useState<{ state: AudioState } | null>(null);
  const { run } = useCatalogUpload();
  const locked = busy || done !== null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return setFileError(t.audioMissing);
    if (!isAudioFile(file)) return setFileError(a.notAudio(AUDIO_FORMAT_LIST));
    setError(null);
    setBusy(true);
    // The typed name goes on the title itself, before its master exists.
    const typed = name.trim();
    if (typed) {
      const named = await renameProjectTitle({
        projectId,
        titleId,
        workingTitle: typed,
      });
      if (!named.ok) {
        setError(named.error);
        return setBusy(false);
      }
    }
    const work = await startTitleWork({ projectId, titleId });
    if (!work.ok) {
      setError(work.error);
      return setBusy(false);
    }
    const chosen = file;
    run(
      [chosen],
      async (f) => ({
        organizationId,
        owner: { kind: "master", id: work.masterId },
        category: "audio",
        file: f,
        audioState,
        durationSeconds: await readAudioDuration(f),
      }),
      (failed, lastError) => {
        setBusy(false);
        if (failed.length === 0) return setDone({ state: audioState });
        setError(lastError ?? t.failed);
      },
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <ToneCallout tone="success">
          {t.done(fr.catalog.audioStates[done.state])}
        </ToneCallout>
        <div>
          <Button type="button" onClick={onContinue}>
            {t.next}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      {/* The name and the audio's state side by side, the same size, the
          row's width; the drop zone under them (Sacha, 17/12/2026). No hint
          under the name: it shifted its field. */}
      <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
        <Field
          name="titleName"
          label={t.nameLabel}
          value={name}
          maxLength={200}
          disabled={locked}
          onChange={(event) => setName(event.target.value)}
        />
        <OptionSelect
          name="audioState"
          label={t.stateLabel}
          required
          items={Object.fromEntries(
            AUDIO_STATES.map((value) => [value, fr.catalog.audioStates[value]]),
          )}
          defaultValue={audioState}
          onValueChange={(value) => isAudioState(value) && setAudioState(value)}
        />
      </div>
      <FieldFrame
        label={t.audioLabel}
        required
        error={fileError}
        errorId={audioErrorId}
      >
        {file && <PendingFiles files={[file]} />}
        <FileDropZone
          label={file ? t.replace : busy ? t.creating : a.add}
          hint={AUDIO_FORMAT_LIST}
          accept={AUDIO_ACCEPT}
          icon={IconVolumeUp}
          disabled={locked}
          describedBy={fileError ? audioErrorId : undefined}
          className={file ? "py-4" : "min-h-48 py-10"}
          onFiles={(files) => {
            if (files[0]) {
              setFile(files[0]);
              setFileError(null);
            }
          }}
        />
      </FieldFrame>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div>
        <Button type="submit" disabled={locked} aria-busy={busy}>
          {busy ? t.creating : t.submit}
        </Button>
      </div>
    </form>
  );
}
