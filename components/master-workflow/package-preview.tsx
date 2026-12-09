import { MissingStemsRow } from "@/components/master-workflow/round/stems-row";
import { DocumentCard } from "@/components/ui/document-card";
import { DocumentSection } from "@/components/ui/document-section";
import { FactRows } from "@/components/ui/fact-row";
import { ViewLink } from "@/components/ui/view-link";
import { masterJourney } from "@/lib/i18n/fr/master-journey";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import type { BriefDirection } from "@/lib/master-workflow/brief-types";
import type { StepView } from "@/lib/master-workflow/transmission";
import { masterStepHref } from "@/lib/ui/master-steps";
import { formatDay } from "@/lib/utils/day";

const fr = { masterJourney, masterRound, masterWorkflow };

const t = fr.masterRound;

/**
 * The package exactly as the engineer will get it, before it leaves, read
 * as a document (audit Master du 04/12/2026, M-G7: a grid of nine rows with
 * their ⓘ and a sentence « Calculé à partir du Brief… »): « Dossier pour
 * Karim Haddou », one section per title (its source, its stems — missing,
 * the row adds them), then Direction, Livraison, Dates and the message, as
 * sentences. A title without its source (or mix final) says it and opens
 * that title's step. The rates never appear: they stay internal.
 */
export function PackagePreview({ view }: { view: StepView }) {
  const d = t.dossier;
  const role = view.role;
  const brief = view.brief;
  const groups = brief ? directionGroups(brief) : [];
  const dates = brief
    ? (role === "mix"
        ? ([
            "mixV1Due",
            "mixFinalDue",
            "masteringDue",
            "masterFinalDue",
          ] as const)
        : (["masteringDue", "masterFinalDue"] as const)
      ).flatMap((key) =>
        brief.dates[key]
          ? [
              `${fr.masterWorkflow.mix.package[key]} ${formatDay(brief.dates[key])}`,
            ]
          : [],
      )
    : [];
  if (role === "mix" && view.releaseDue)
    dates.push(d.release(formatDay(view.releaseDue)));
  const delivery = [
    role === "mix" && brief && brief.deliverables.length > 0
      ? `${d.deliverables} : ${brief.deliverables
          .map((key) => fr.masterWorkflow.brief.deliverables[key])
          .join(", ")}`
      : null,
    brief?.formats ? `${d.formats} : ${brief.formats}` : null,
    role === "mix" && brief?.revisions != null
      ? `${d.revisions} : ${brief.revisions}`
      : null,
  ].filter((line): line is string => line !== null);
  return (
    <DocumentCard
      name={
        view.engineer
          ? d.documentFor(view.engineer.name)
          : t.package.title[role]
      }
    >
      <div className="flex flex-col px-4 pb-2">
        {view.titles.map((title) => (
          <TitleSection key={title.id} title={title} view={view} />
        ))}
        {role === "mix" && (
          <DocumentSection
            id={`package-direction-${role}`}
            title={
              view.titles.some((x) => x.own) ? d.directionCommon : d.direction
            }
          >
            {groups.length ? (
              <DirectionGroups groups={groups} />
            ) : (
              <p className="text-body-sm font-semibold text-error">
                {d.noDirection}
              </p>
            )}
          </DocumentSection>
        )}
        {delivery.length > 0 && (
          <DocumentSection id={`package-delivery-${role}`} title={d.delivery}>
            <Lines lines={delivery} />
          </DocumentSection>
        )}
        {dates.length > 0 && (
          <DocumentSection id={`package-dates-${role}`} title={d.dates}>
            <Lines lines={dates} />
          </DocumentSection>
        )}
        {brief?.message && (
          <DocumentSection
            id={`package-message-${role}`}
            title={d.message[role]}
          >
            <p className="text-body-sm whitespace-pre-line">{brief.message}</p>
          </DocumentSection>
        )}
      </div>
    </DocumentCard>
  );
}

/** Lines of a section, as sentences. */
function Lines({ lines }: { lines: string[] }) {
  return (
    <ul className="flex flex-col gap-1 text-body-sm">
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}

/** One title of the package: its source, its stems, its own direction. */
function TitleSection({
  title,
  view,
}: {
  title: StepView["titles"][number];
  view: StepView;
}) {
  const d = t.dossier;
  const role = view.role;
  return (
    <DocumentSection
      id={`package-title-${title.id}`}
      title={d.titleValue(title.title, title.artists)}
    >
      {title.source ? (
        <p className="text-body-sm">
          {`${d.source[role]} : ${title.source.fileName}`}
        </p>
      ) : (
        <ViewLink
          href={`${masterStepHref(view.projectId, role === "mix" ? "source" : "mix")}?titre=${title.id}`}
          className="text-body-sm font-semibold text-error underline-offset-2 hover:underline"
        >
          {fr.masterJourney.packageMissing[role](title.title)}
        </ViewLink>
      )}
      {role === "mix" &&
        (title.stems > 0 ? (
          <p className="text-body-sm">
            {`${d.stems} : ${t.before.stemsCount(title.stems)}`}
          </p>
        ) : (
          <FactRows>
            <MissingStemsRow
              organizationId={view.organizationId}
              masterId={title.id}
              title={title.title}
            />
          </FactRows>
        ))}
      {role === "mix" && title.own && (
        <DirectionGroups groups={directionGroups(title.own)} />
      )}
    </DocumentSection>
  );
}

const directionGroups = (direction: BriefDirection) =>
  (["direction", "references", "constraints"] as const).flatMap((key) =>
    direction[key] ? [{ key, text: direction[key] }] : [],
  );

/** The artistic direction by group, one line said per bullet. */
function DirectionGroups({
  groups,
}: {
  groups: ReturnType<typeof directionGroups>;
}) {
  const d = t.dossier;
  return (
    <span className="flex flex-col gap-1.5">
      {groups.map((g) => (
        <span key={g.key} className="flex flex-col gap-0.5">
          <span className="text-caption text-muted-foreground">
            {d.directionGroups[g.key]}
          </span>
          <ul className="list-disc pl-5">
            {g.text
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => (
                <li key={line}>{line}</li>
              ))}
          </ul>
        </span>
      ))}
    </span>
  );
}
