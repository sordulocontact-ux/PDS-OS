import { buttonVariants } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import type {
  SourceStepView,
  SourceTitle,
} from "@/lib/master-workflow/source-step";
import { masterStepHref } from "@/lib/ui/master-steps";
import { formatShortDay } from "@/lib/utils/day";

import { AudioFileActions } from "./audio-file-actions";
import { AudioFileCard } from "@/components/master-workflow/shared/audio-file-card";
import { KeepReceivedButton } from "./keep-received-button";

const fr = { masterReceived };

const t = fr.masterReceived;

/**
 * A master final received from outside, on the Source (subject 12): its
 * card stays, whatever was filed, and the way to « Contrôler le master final
 * reçu », at the Master final (« Voir le Master final » once it is checked).
 * The Source is done outside: no warning tone nor primary button here, the
 * check belongs to the Master final, where the journey points (Sacha,
 * 29/11/2026). No sentence: the journey says « Fait à l'extérieur ».
 */
export function ReceivedSource({
  view,
  title,
  file,
}: {
  view: SourceStepView;
  title: SourceTitle;
  file: NonNullable<SourceTitle["received"]>;
}) {
  const checked = title.status.master === "final";
  const start = title.start;
  return (
    <AudioFileCard
      file={file}
      badge={
        checked
          ? { tone: "success", label: t.check.checked }
          : { tone: "neutral", label: t.check.received }
      }
      line={
        checked && start?.checkedAt
          ? t.check.checkedBy(start.checkedBy, formatShortDay(start.checkedAt))
          : undefined
      }
      menu={
        view.organizationId && (
          <AudioFileActions
            organizationId={view.organizationId}
            masterId={title.id}
            file={file}
          />
        )
      }
    >
      <ViewLink
        href={`${masterStepHref(view.projectId, "final")}?titre=${title.id}`}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        {checked ? t.check.toFinal : t.check.go}
      </ViewLink>
    </AudioFileCard>
  );
}

/** A step reopened on a received master: one line, the way back while
 * the workflow has nothing for the title, and the received file, still
 * shown (the proof of its deposit stays). */
export function ReopenedLine({
  view,
  title,
}: {
  view: SourceStepView;
  title: SourceTitle;
}) {
  const stage = title.status.reopened;
  if (!stage) return null;
  const untouched = !title.current && !title.declared;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-body-sm text-[color:var(--text-secondary)]">
          {t.reopen.line(stage, title.start?.reopenReason ?? null)}
        </p>
        {view.canConfirm && untouched && (
          <KeepReceivedButton projectId={view.projectId} masterId={title.id} />
        )}
      </div>
      {title.reopenedFrom && (
        <AudioFileCard
          file={title.reopenedFrom}
          badge={{ tone: "neutral", label: t.check.received }}
        />
      )}
    </div>
  );
}
