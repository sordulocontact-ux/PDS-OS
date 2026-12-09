import { IconDisc } from "@/components/icons";
import { AudioFile } from "@/components/ui/audio-file";
import { DocumentCard } from "@/components/ui/document-card";
import { FactList } from "@/components/ui/fact-list";
import { StatusBadge } from "@/components/ui/status-badge";
import { fileFormat, formatFileSize } from "@/lib/catalog/file-rules";
import { formatDuration } from "@/lib/catalog/types";
import { catalog } from "@/lib/i18n/fr/catalog";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import type { AudioState } from "@/lib/catalog/title-rules";
import type { Tone } from "@/lib/ui/state-tones";
import { formatShortDay } from "@/lib/utils/day";

const fr = { catalog, masterReceived };

const t = fr.masterReceived.file;

/** What the card shows of a file (a Source version, a Master final). */
export type AudioCardFile = {
  fileName: string;
  audioState: AudioState;
  listenUrl: string | null;
  downloadUrl: string | null;
  mime: string;
  bytes: number;
  durationSeconds: number | null;
  addedBy: string | null;
  createdAt: string;
};

/**
 * An audio file of a title, as the proof of its deposit (subject 03: « une
 * carte audio persistante »): its name and state in the head, the player
 * with its waveform and « Télécharger », then what it is — audio state,
 * format, weight, duration, who imported it and when — and the gestures on
 * it (`children`: Remplacer, Supprimer, the step's main button). The same
 * card on the Source and on the Master final.
 */
export function AudioFileCard({
  file,
  badge,
  line,
  menu,
  children,
}: {
  file: AudioCardFile;
  // The « ⋯ » in the card's head (AudioFileActions).
  menu?: React.ReactNode;
  // What the step made of it (« Confirmée par … le 22/11 »).
  line?: React.ReactNode;
  // The title's state for this file (« À confirmer », « Contrôlé »).
  badge?: { tone: Tone; label: string } | null;
  children?: React.ReactNode;
}) {
  return (
    <DocumentCard
      name={file.fileName}
      icon={IconDisc}
      line={line}
      action={
        (badge || menu) && (
          <span className="flex items-center gap-2">
            {badge && (
              <StatusBadge tone={badge.tone} size="sm">
                {badge.label}
              </StatusBadge>
            )}
            {menu}
          </span>
        )
      }
    >
      <div className="flex flex-col gap-4 p-3.5 modern:p-4">
        <AudioFileDetails file={file} />
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </DocumentCard>
  );
}

/**
 * The player with its waveform and « Télécharger », then what the file is:
 * audio state, format, weight, duration, who imported it and when. The body
 * of AudioFileCard, also the file of a version of the Mix and the Mastering
 * (`omit`: facts its own card already says, like who deposited it).
 */
export function AudioFileDetails({
  file,
  omit = [],
}: {
  file: AudioCardFile;
  omit?: Array<"state" | "importedBy" | "importedOn">;
}) {
  const shown = (key: (typeof omit)[number]) => !omit.includes(key);
  return (
    <div className="flex flex-col gap-4">
      <AudioFile
        label={t.listen(file.fileName)}
        listenUrl={file.listenUrl}
        downloadUrl={file.downloadUrl}
        className="max-w-none"
      />
      <FactList
        className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-x-4 gap-y-3 rounded-none border-0 bg-transparent p-0"
        // Nothing read (a duration not measured): left out, never « — »
        // (audit du 04/12/2026).
        facts={[
          ...(shown("state")
            ? [
                {
                  label: t.state,
                  value: fr.catalog.audioStates[file.audioState],
                },
              ]
            : []),
          {
            label: t.format,
            value: fileFormat(file.fileName, file.mime) || null,
          },
          { label: t.size, value: formatFileSize(file.bytes) },
          {
            label: t.duration,
            value: file.durationSeconds
              ? formatDuration(file.durationSeconds)
              : null,
            valueClassName: "tabular-nums",
          },
          // Deposited by an engineer's link: nobody of the team to name.
          ...(shown("importedBy") && file.addedBy
            ? [{ label: t.importedBy, value: file.addedBy }]
            : []),
          ...(shown("importedOn")
            ? [
                {
                  label: t.importedOn,
                  value: formatShortDay(file.createdAt, { bare: true }),
                  valueClassName: "tabular-nums",
                },
              ]
            : []),
        ].filter((fact) => fact.value !== null)}
        emptyLabel="—"
      />
    </div>
  );
}
