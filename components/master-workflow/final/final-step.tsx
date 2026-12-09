import { StepSection } from "@/components/shell/journey/step-section";

import { AudioFileCard } from "@/components/master-workflow/shared/audio-file-card";
import { TitlesCallout } from "@/components/master-workflow/shared/titles-callout";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ToneCallout } from "@/components/ui/tone-callout";
import { masterFinal } from "@/lib/i18n/fr/master-final";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import type { FinalTitle, FinalView } from "@/lib/master-workflow/final";
import type { ReceivedMaster } from "@/lib/master-workflow/received";
import { HIDDEN_IN_LOCKED_STEP } from "@/lib/ui/journey";
import { masterStepHref } from "@/lib/ui/master-steps";
import { formatShortDay, formatShortInstant } from "@/lib/utils/day";

import { DeliverableReceived } from "./deliverable-received";
import { ReceivedFinal } from "./received-final";

const fr = { masterWorkflow, masterFinal, masterReceived };

const t = fr.masterFinal;
const labels = fr.masterWorkflow.brief.deliverables;

/**
 * The Master final step (proto `master:final`): per title, the file at the
 * Catalogue, listened to, its state and ISRC, where it comes from, what it
 * unlocks (Distribution, the SACEM bulletin's duration), then the other
 * deliverables of the Brief, expected or received.
 */
export function FinalStep({
  view,
  whole = view,
  received,
  labels,
}: {
  view: FinalView;
  // A Master of several titles shows one title at a time (lot 8): what the
  // other titles still miss is named, each opening its own page (audit du
  // 29/11/2026), never counted with the one shown.
  whole?: FinalView;
  // The masters finals received from outside, to check (subject 12).
  received?: Map<string, ReceivedMaster>;
  // The titles as the project names them (the trail's).
  labels?: ReadonlyMap<string, string>;
}) {
  const lacking = (x: FinalTitle) =>
    x.deliverables.filter((d) => !d.received).length;
  const shown = new Set(view.titles.map((x) => x.id));
  const missing = view.titles.reduce((n, x) => n + lacking(x), 0);
  const others = whole.titles.filter((x) => !shown.has(x.id) && lacking(x) > 0);
  const allFinal =
    whole.titles.length > 0 &&
    whole.titles.every((x) => x.final ?? x.before) &&
    // A master final received is final once checked (subject 12); with
    // only received ones, no deliverable of a Brief to say received.
    [...(received?.values() ?? [])].every((r) => r.checked) &&
    whole.titles.some((x) => !received?.has(x.id));
  return (
    <div className="flex flex-col gap-5">
      {view.titles.map((title) => (
        <TitleFinal
          key={title.id}
          title={title}
          view={view}
          several={view.titles.length > 1}
          received={received?.get(title.id) ?? null}
        />
      ))}
      {/* « Tous les livrables sont reçus » in green left the screen: the
          step's head says what is left, if anything (M-G11). */}
      {allFinal && missing > 0 && (
        <ToneCallout tone="info">{t.missing(missing)}</ToneCallout>
      )}
      {allFinal && others.length > 0 && (
        <TitlesCallout
          tone="info"
          text={t.othersMissing(
            others.map((x) => labels?.get(x.id) ?? x.title),
          )}
          links={others.map((x) => ({
            key: x.id,
            href: `${masterStepHref(view.projectId, "final")}?titre=${x.id}`,
            label: t.openTitle(labels?.get(x.id) ?? x.title),
          }))}
        />
      )}
    </div>
  );
}

function TitleFinal({
  title,
  view,
  several,
  received,
}: {
  title: FinalTitle;
  view: FinalView;
  several: boolean;
  received: ReceivedMaster | null;
}) {
  const file = title.final ?? title.before;
  return (
    <section className="flex flex-col gap-3">
      {several && <StepSection title={`« ${title.title} »`} />}
      {received ? (
        <ReceivedFinal
          projectId={view.projectId}
          masterId={title.id}
          received={received}
          canEdit={view.canEdit}
        />
      ) : !file ? (
        // A locked step already says it (« Se débloque quand Mastering est
        // fait »): never twice (Sacha, 29/11/2026).
        <ToneCallout tone="info" className={HIDDEN_IN_LOCKED_STEP}>
          {t.waiting}
        </ToneCallout>
      ) : (
        <>
          <AudioFileCard
            file={{
              ...file,
              audioState: "final_master",
              addedBy: null,
            }}
            badge={
              title.audioState === "final_master"
                ? { tone: "success", label: t.atCatalogue }
                : { tone: "neutral", label: t.notYet }
            }
            // Its ISRC on the card; « Origine » and « Repris par » leave the
            // screen (audit du 04/12/2026, M-G11: the frieze and the
            // Distribution say what follows).
            line={[
              title.final
                ? t.validated(
                    title.final.number,
                    title.final.decidedBy,
                    formatShortDay(title.final.decidedAt, { bare: true }),
                  )
                : t.before(
                    formatShortDay(title.before?.addedAt ?? "", {
                      bare: true,
                    }),
                  ),
              title.isrc ? t.isrcLine(title.isrc) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          />
        </>
      )}
      {!received && title.deliverables.length > 0 && (
        <StepSection title={t.deliverables}>
          {/* A deliverable = a card: received, its file; expected, a dashed
              place that says whom we wait for (M-G11). */}
          <FactCards>
            {title.deliverables.map((d) =>
              d.received ? (
                <FactCard
                  key={d.key}
                  label={labels[d.key]}
                  value={
                    <span className="break-all">
                      {d.fileName ?? t.received}
                    </span>
                  }
                  badge={
                    <FactSourceHint
                      label={
                        d.viaLink && d.at
                          ? t.receivedVia(
                              formatShortInstant(d.at),
                              view.engineer,
                            )
                          : t.receivedSource(null)
                      }
                    />
                  }
                />
              ) : (
                <div
                  key={d.key}
                  className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-dashed border-[color:var(--border-default)] p-4"
                >
                  <span className="text-caption text-[color:var(--text-secondary)]">
                    {labels[d.key]}
                  </span>
                  <span className="text-body-sm font-semibold text-[color:var(--text-secondary)]">
                    {view.engineer ? t.waitingFor(view.engineer) : t.expected}
                  </span>
                  {view.canEdit && (
                    <span className="mt-auto pt-1">
                      <DeliverableReceived
                        projectId={view.projectId}
                        masterId={title.id}
                        deliverable={d.key}
                      />
                    </span>
                  )}
                </div>
              ),
            )}
          </FactCards>
        </StepSection>
      )}
    </section>
  );
}
