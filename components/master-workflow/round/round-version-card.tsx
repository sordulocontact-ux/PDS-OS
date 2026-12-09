import type { ReactNode } from "react";

import { IconDisc } from "@/components/icons";
import { AudioFileDetails } from "@/components/master-workflow/shared/audio-file-card";
import { DocumentCard } from "@/components/ui/document-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { audioStateOf } from "@/lib/catalog/title-rules";
import { masterJourney } from "@/lib/i18n/fr/master-journey";
import { masterRound } from "@/lib/i18n/fr/master-round";
import type { MixVersion } from "@/lib/master-workflow/mix-types";
import type { RoundStepView } from "@/lib/master-workflow/round-step";
import type { Tone } from "@/lib/ui/state-tones";
import { formatShortDay, formatShortInstant } from "@/lib/utils/day";

import { SentRequest, sentOf } from "./sent-request";
import { VersionComments } from "./version-comments";

const fr = { masterJourney, masterRound };

const t = fr.masterRound;

function statusOf(
  v: MixVersion,
  reopened: boolean,
  stage: "mix" | "mastering",
): { tone: Tone; label: string } {
  if (reopened) return { tone: "neutral", label: t.versions.states.reopened };
  if (v.decision === "approved")
    return { tone: "success", label: t.versions.states.approved[stage] };
  if (v.decision === "changes_requested")
    return { tone: "warning", label: t.versions.states.changes };
  if (v.feedbackSentAt) return { tone: "info", label: t.versions.states.sent };
  return { tone: "info", label: t.versions.states.listen };
}

/**
 * One version of a round, one card (audit Master du 04/12/2026, M-G9: a
 * version is an object): the head « Mix V1 », who deposited it, when and
 * on which source, its state; what it corrects on the info strip
 * (« Corrections reçues : répond à la demande sur le Mix V1 »); then the
 * file, what the engineer received about it (SentRequest) and the team's
 * feedback. `children`: under the version in listening, its feedback form
 * (VersionFeedback); `foot`: the decision at the bottom of the card —
 * « Valider ce mix » / « Demander une modification » for the validator,
 * « Validé par … » and « Rouvrir le mix » once validated.
 */
export function RoundVersionCard({
  round,
  version: v,
  previous = null,
  engineer,
  pending = false,
  foot = null,
  children,
}: {
  round: RoundStepView;
  version: MixVersion;
  // The version before it: its request is what this one corrects.
  previous?: MixVersion | null;
  engineer: string;
  // Undecided and listened to now: its feedback comes in `children`.
  pending?: boolean;
  // The decision, at the bottom of the card (the validated version's
  // « Rouvrir le mix » with its note).
  foot?: ReactNode;
  children?: ReactNode;
}) {
  const label = fr.masterJourney.versionLabel[round.stage];
  const x = round.extras[v.id];
  const by = v.createdBy ?? engineer;
  const asked = previous ? sentOf(previous) : null;
  const status = statusOf(v, Boolean(x?.reopenedAt), round.stage);
  const approved = v.decision === "approved" && !x?.reopenedAt;
  return (
    <DocumentCard
      name={t.versions.name(label, v.number)}
      line={t.versions.meta(
        t.versions.deposited(
          by,
          x?.viaLink ?? false,
          formatShortInstant(v.createdAt),
        ),
        "",
        x?.source ?? null,
      )}
      icon={IconDisc}
      action={<StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
      change={
        asked && previous ? (
          <span className="flex flex-col gap-1">
            <b className="font-semibold">
              {t.chain.answers(
                label,
                previous.number,
                // « du 04/11 », never « du le 04/11 » (audit du 04/12/2026).
                formatShortDay(asked.at, { bare: true }),
              )}
            </b>
            <span className="whitespace-pre-wrap">« {asked.text} »</span>
          </span>
        ) : null
      }
    >
      <div className="flex flex-col gap-3 p-3.5 modern:p-4">
        <AudioFileDetails
          file={{
            fileName: v.fileName,
            audioState: audioStateOf(v.audioState) ?? "mix",
            listenUrl: v.openUrl,
            downloadUrl: v.downloadUrl,
            mime: v.mime,
            bytes: v.bytes,
            durationSeconds: v.durationSeconds,
            addedBy: null,
            createdAt: v.createdAt,
          }}
          // The head already says who deposited it, when and on which source.
          omit={["state", "importedBy", "importedOn"]}
        />
        <SentRequest version={v} engineer={engineer} />
        {x?.reopenedAt && (
          <p className="text-[length:var(--type-body-sm)]">
            {t.versions.reopenedNote(
              null,
              formatShortDay(x.reopenedAt),
              x.reopenReason ?? "",
            )}
          </p>
        )}
        {!pending && v.comments.length > 0 && (
          <VersionComments comments={v.comments} engineer={engineer} />
        )}
      </div>
      {children}
      {(foot || approved) && (
        <div className="flex flex-col gap-3 border-t border-[color:var(--border-hairline)] p-3.5 modern:p-4">
          {approved && (
            <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
              {t.versions.approvedNote(
                label,
                v.decidedBy,
                v.decidedAt ? formatShortDay(v.decidedAt) : "",
              )}
            </p>
          )}
          {foot}
        </div>
      )}
    </DocumentCard>
  );
}
