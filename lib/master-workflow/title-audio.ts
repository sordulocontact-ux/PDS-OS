// Where a title stands in its audio, for the Master and for whoever lists
// the titles (the Source step, the journey, the Vue d'ensemble's titles):
// its point of departure, its source and its master final (Ibé's feedback
// « PDS MIC 3 », subjects 03 and 12). Pure and client-safe: every state is
// read from the files, the confirmations and the versions people recorded,
// never from PO (CLAUDE.md, rule 6).

import type { AudioState } from "@/lib/catalog/title-rules";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import type { Tone } from "@/lib/ui/state-tones";

/** « On part d'une maquette », « Le mix est déjà prêt », « Le master final
 * est déjà prêt ». */
export const MASTER_STARTS = ["demo", "mix", "final"] as const;
export type MasterStart = (typeof MASTER_STARTS)[number];

export const isMasterStart = (value: unknown): value is MasterStart =>
  (MASTER_STARTS as readonly unknown[]).includes(value);

/** The row of `master_title_starts` (null: nothing recorded). */
export type TitleStartRow = {
  masterId: string;
  // The answer to the question asked when the title had no audio.
  start: MasterStart | null;
  checkedFileId: string | null;
  checkedAt: string | null;
  checkedBy: string | null;
  reopened: "mix" | "mastering" | null;
  reopenReason: string | null;
  reopenedAt: string | null;
  reopenedBy: string | null;
};

/** The Source of a title: nothing to start from yet, a file to confirm,
 * confirmed (a source, or a mix used as Mix final), or a master final
 * received from outside (Source, Brief, Mixage, Mastering done elsewhere). */
export type TitleSourceState =
  "missing" | "to_confirm" | "confirmed" | "received";

/** The master final of a title: none yet, the workflow working on it, a
 * received one to check, or there (validated by the workflow, or received
 * and checked). */
export type TitleMasterState = "none" | "in_progress" | "to_check" | "final";

export type TitleAudioStatus = {
  // Read from the audio when possible, else the answer recorded.
  start: MasterStart | null;
  startFromAudio: boolean;
  source: TitleSourceState;
  master: TitleMasterState;
  // The received master final (the newest), when the title has one.
  receivedFileId: string | null;
  reopened: "mix" | "mastering" | null;
};

export type TitleAudioInput = {
  // The title's audio versions, any order.
  audio: Array<{
    id: string;
    fileName: string;
    audioState: AudioState;
    createdAt: string;
  }>;
  // Its source confirmations in this project (any order).
  sources: Array<{ fileId: string }>;
  // Its versions in this project's rounds: a mix of a round is never taken
  // for a mix received from outside (by its file name, as the Source does).
  versions: Array<{
    stage: "mix" | "mastering";
    decision: string | null;
    fileName: string;
  }>;
  start: TitleStartRow | null;
};

const newest = <A extends { createdAt: string }>(list: A[]): A | undefined =>
  list.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

/**
 * A title's point of departure, source and master final. A master final
 * received while the workflow has nothing for the title (no source, no
 * version) and no step was reopened is its point of entry: « Contrôler le
 * master final reçu », never « Importer une maquette ».
 */
export function titleAudioStatus(input: TitleAudioInput): TitleAudioStatus {
  const { audio, sources, versions, start } = input;
  const roundNames = new Set(versions.map((v) => v.fileName));
  const finals = audio.filter((a) => a.audioState === "final_master");
  const mixes = audio.filter(
    (a) => a.audioState === "mix" && !roundNames.has(a.fileName),
  );
  const demos = audio.filter(
    (a) => a.audioState === "demo" || a.audioState === "rough_mix",
  );
  const reopened = start?.reopened ?? null;
  const workflowStarted = sources.length > 0 || versions.length > 0;
  const received =
    !reopened && !workflowStarted ? (newest(finals) ?? null) : null;
  const mixFinal = versions.some(
    (v) => v.stage === "mix" && v.decision === "approved",
  );
  const masterFinal = versions.some(
    (v) => v.stage === "mastering" && v.decision === "approved",
  );

  const fromAudio: MasterStart | null =
    reopened === "mix"
      ? "demo"
      : reopened === "mastering"
        ? "mix"
        : received
          ? "final"
          : mixes.length > 0 && !workflowStarted
            ? "mix"
            : demos.length > 0 || workflowStarted
              ? "demo"
              : null;

  const candidates =
    reopened === "mastering" ? mixes.length : demos.length + mixes.length;
  const source: TitleSourceState = received
    ? "received"
    : sources.length > 0 || mixFinal
      ? "confirmed"
      : candidates > 0
        ? "to_confirm"
        : "missing";
  const checked = received !== null && start?.checkedFileId === received.id;
  const master: TitleMasterState = masterFinal
    ? "final"
    : received
      ? checked
        ? "final"
        : "to_check"
      : workflowStarted
        ? "in_progress"
        : "none";

  return {
    start: fromAudio ?? start?.start ?? null,
    startFromAudio: fromAudio !== null,
    source,
    master,
    receivedFileId: received?.id ?? null,
    reopened,
  };
}

/** The Source is settled for the title: confirmed, or received. */
export const sourceReady = (status: TitleAudioStatus) =>
  status.source === "confirmed" || status.source === "received";

/** « 6 titres prêts · 1 à confirmer · 1 sans fichier »: the counts. A step
 * reopened on a received master has a file, but a new one to give: to
 * confirm, never « sans fichier ». */
export function sourceCounts(statuses: TitleAudioStatus[]) {
  const reopenedEmpty = (s: TitleAudioStatus) =>
    s.source === "missing" && s.reopened !== null;
  return {
    ready: statuses.filter(sourceReady).length,
    toConfirm: statuses.filter(
      (s) => s.source === "to_confirm" || reopenedEmpty(s),
    ).length,
    missing: statuses.filter((s) => s.source === "missing" && !s.reopened)
      .length,
  };
}

/** The tone of a title's dot on the Source (lib/ui/state-tones.ts rules:
 * success = done, warning = waiting for someone's action, neutral =
 * nothing yet). */
export function sourceTone(status: TitleAudioStatus): Tone {
  if (status.source === "received")
    return status.master === "to_check" ? "warning" : "success";
  if (status.source === "confirmed") return "success";
  if (status.source === "to_confirm" || status.reopened) return "warning";
  return "neutral";
}

/** What a title's dot says on the Source, in the Master's title list and in
 * its switcher (sourceTone's words). */
export function sourceStateLabel(status: TitleAudioStatus): string {
  const t = masterReceived.state;
  switch (status.source) {
    case "missing":
      return status.reopened ? t.reopened : t.missing;
    case "to_confirm":
      return t.toConfirm;
    case "confirmed":
      return t.confirmed;
    case "received":
      return status.master === "to_check" ? t.toCheck : t.checked;
  }
}
