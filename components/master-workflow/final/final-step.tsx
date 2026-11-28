import Link from "next/link";

import { AudioFileCard } from "@/components/master-workflow/shared/audio-file-card";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { masterFinal } from "@/lib/i18n/fr/master-final";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import type { FinalTitle, FinalView } from "@/lib/master-workflow/final";
import type { ReceivedMaster } from "@/lib/master-workflow/received";
import { formatShortDay, formatShortInstant } from "@/lib/utils/day";

import { DeliverableReceived } from "./deliverable-received";
import { ReceivedFinal } from "./received-final";

const fr = { masterWorkflow, masterFinal, masterReceived };

const t = fr.masterFinal;
const labels = fr.masterWorkflow.brief.deliverables;
const h3 =
  "text-[length:var(--type-body-md)] leading-[var(--type-body-md-lh)] font-semibold";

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
}: {
  view: FinalView;
  // A collective shows one title at a time (lot 8): what is still missing
  // is counted on all its titles all the same, never on the one shown.
  whole?: FinalView;
  // The masters finals received from outside, to check (subject 12).
  received?: Map<string, ReceivedMaster>;
}) {
  const missing = whole.titles.reduce(
    (n, x) => n + x.deliverables.filter((d) => !d.received).length,
    0,
  );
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
      {allFinal && (
        <ToneCallout tone={missing ? "info" : "success"}>
          {missing ? t.missing(missing) : t.done}
        </ToneCallout>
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
      {several && <h3 className={h3}>« {title.title} »</h3>}
      {received ? (
        <ReceivedFinal
          projectId={view.projectId}
          masterId={title.id}
          received={received}
          canEdit={view.canEdit}
        />
      ) : !file ? (
        <ToneCallout tone="info">{t.waiting}</ToneCallout>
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
            line={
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
                  )
            }
          />
          <FactRows>
            <FactRow
              label={t.catalogue}
              value={t.catalogueValue(title.title, title.isrc)}
              source={t.catalogueSource}
            />
            <FactRow
              label={t.lineage}
              value={
                <span className="flex flex-col">
                  {title.lineage.source && (
                    <span>
                      {t.lineageSource(title.lineage.source.fileName)}
                    </span>
                  )}
                  {title.lineage.mixFinal && (
                    <span>
                      {t.lineageMix(
                        title.lineage.mixFinal.number,
                        title.lineage.mixFinal.fileName,
                      )}
                    </span>
                  )}
                  {title.final && (
                    <span>
                      {t.lineageMaster(
                        title.final.number,
                        title.final.fileName,
                      )}
                    </span>
                  )}
                </span>
              }
            />
            <FactRow
              label={t.unlocks}
              value={
                <span className="flex flex-col">
                  <span>{t.unlocksDistribution}</span>
                  <span>{t.unlocksLegal(title.durationSeconds)}</span>
                </span>
              }
              source={t.unlocksSource}
              side={
                <Link
                  // The title's release (its own, or the compilation).
                  href={`${routes.projectRelease(view.projectId)}?titre=${title.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <ButtonRoll>{t.toDistribution}</ButtonRoll>
                </Link>
              }
            />
          </FactRows>
        </>
      )}
      {!received && title.deliverables.length > 0 && (
        <section className="flex flex-col gap-2.5 modern:gap-2">
          <h3 className={h3}>{t.deliverables}</h3>
          <FactRows>
            {title.deliverables.map((d) => (
              <FactRow
                key={d.key}
                label={labels[d.key]}
                value={
                  d.fileName ? (
                    <b className="font-semibold break-all">{d.fileName}</b>
                  ) : d.received ? (
                    t.received
                  ) : (
                    t.expected
                  )
                }
                source={
                  d.viaLink && d.at
                    ? t.receivedVia(formatShortInstant(d.at), view.engineer)
                    : d.received
                      ? t.receivedSource(null)
                      : t.expectedSource
                }
                state={
                  d.received
                    ? { tone: "success", label: t.received }
                    : { tone: "neutral", label: t.expected }
                }
                side={
                  view.canEdit &&
                  !d.received && (
                    <DeliverableReceived
                      projectId={view.projectId}
                      masterId={title.id}
                      deliverable={d.key}
                    />
                  )
                }
              />
            ))}
          </FactRows>
          {view.engineer &&
            title.final &&
            title.deliverables.some((d) => !d.received) && (
              <p className="text-[length:var(--type-caption)] text-[color:var(--text-secondary)]">
                {t.waitingEngineer(
                  view.engineer,
                  title.deliverables.filter((d) => !d.received).length,
                )}
              </p>
            )}
        </section>
      )}
    </section>
  );
}
