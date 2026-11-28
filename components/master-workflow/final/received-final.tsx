import { AudioFile } from "@/components/ui/audio-file";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { masterFinal } from "@/lib/i18n/fr/master-final";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { AudioFileCard } from "@/components/master-workflow/source/audio-file-card";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import type { ReceivedMaster } from "@/lib/master-workflow/received";
import { formatShortDay } from "@/lib/utils/day";

import { ReceivedCheckForm } from "./received-check-form";
import { ReopenStepButton } from "./reopen-step-button";

const fr = { masterFinal, masterReceived };

const t = fr.masterReceived.check;

/**
 * A master final received from outside, at the Master final (subject 12):
 * « Contrôler le master final reçu » — the file's card (player, format,
 * weight, duration, import), its complementary versions, then who mixed and
 * mastered it for the credits and « Valider le master final ». Checked: who
 * validated it, the credits, « Rouvrir une étape ».
 */
export function ReceivedFinal({
  projectId,
  masterId,
  received,
  canEdit,
}: {
  projectId: string;
  masterId: string;
  received: ReceivedMaster;
  canEdit: boolean;
}) {
  const { file, others, checked } = received;
  return (
    <div className="flex flex-col gap-5">
      <AudioFileCard
        file={file}
        badge={
          checked
            ? { tone: "success", label: t.checked }
            : { tone: "warning", label: t.toCheck }
        }
        line={
          checked && received.checkedAt
            ? t.checkedBy(
                received.checkedBy,
                formatShortDay(received.checkedAt),
              )
            : undefined
        }
      />
      {others.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h3 className="text-body-md font-semibold">{t.others}</h3>
          {others.map((other) => (
            <AudioFile
              key={other.id}
              name={other.fileName}
              label={fr.masterReceived.file.listen(other.fileName)}
              listenUrl={other.listenUrl}
              downloadUrl={other.downloadUrl}
              className="max-w-none"
            />
          ))}
        </section>
      )}
      {canEdit && !checked ? (
        <ReceivedCheckForm
          projectId={projectId}
          masterId={masterId}
          fileId={file.id}
          mixedBy={received.mixedBy}
          masteredBy={received.masteredBy}
        />
      ) : (
        <>
          <FactRows>
            <FactRow
              label={t.mixedLabel}
              value={received.mixedBy?.name ?? "—"}
            />
            <FactRow
              label={t.masteredLabel}
              value={received.masteredBy?.name ?? "—"}
            />
          </FactRows>
          <div className="flex flex-wrap gap-2">
            <ViewLink
              // The title's release (its own, or the compilation).
              href={`${routes.projectRelease(projectId)}?titre=${masterId}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ButtonRoll>{fr.masterFinal.toDistribution}</ButtonRoll>
            </ViewLink>
            {canEdit && (
              <ReopenStepButton projectId={projectId} masterId={masterId} />
            )}
          </div>
        </>
      )}
    </div>
  );
}
