"use client";

import { ContractWaiverButtons } from "@/components/legal/participations/waiver-actions";
import { FormMessage } from "@/components/auth/form-message";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { TitleNameField } from "@/components/projects/titles/title-name-field";
import { StepSection } from "@/components/shell/journey/step-section";
import { Button, buttonVariants } from "@/components/ui/button";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { ViewLink } from "@/components/ui/view-link";
import { saveMasterCode, savePLine } from "@/lib/catalog/master/codes-actions";
import { parseMasterCode } from "@/lib/catalog/master/codes";
import type { CheckKey } from "@/lib/distribution/checks";
import type { ReadinessItem } from "@/lib/distribution/readiness";
import { recordDistributionCheck } from "@/lib/distribution/validation-actions";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { masterPage } from "@/lib/i18n/fr/master-page";
import { projectTitles } from "@/lib/i18n/fr/project-titles";

const fr = { distributionJourney, masterPage, projectTitles };

const t = fr.distributionJourney.doc.gaps;
const naming = fr.projectTitles.naming;

export type DossierGap = {
  // `param:`, `check:` or `blocker:` (dossier-gaps.ts).
  key: string;
  label: string;
  // Where it is corrected outside this page.
  href?: string;
  // Typed on its line.
  fill?: ReadinessItem["fill"];
  // The direction's contract waivers, from the blocker.
  waive?: ReadinessItem["waivable"];
  // A check read as coherent: marked on its line.
  check?: CheckKey;
};

/**
 * What still stops the sending, at the foot of the dossier (Sacha,
 * 02/01/2027): the same motif as « À compléter » of the SACEM bulletin —
 * one count beside the title, then a line each, its name at the left and its
 * gesture at the right, what is to complete apart from what is to check. A
 * line settled goes; nothing left, no block.
 */
export function DossierGapsList({
  projectId,
  titleId,
  gaps,
  tried,
  goTo,
}: {
  projectId: string;
  // A title's release: its provisional name is typed on place.
  titleId: string | null;
  gaps: DossierGap[];
  // A sending was tried: the count turns red.
  tried: boolean;
  // To the element's own place in the document above.
  goTo: (key: string) => void;
}) {
  const groups = [
    {
      title: t.complete,
      lines: gaps.filter((g) => !g.key.startsWith("check:")),
    },
    { title: t.verify, lines: gaps.filter((g) => g.key.startsWith("check:")) },
  ].filter((g) => g.lines.length > 0);
  return (
    <StepSection
      title={t.title}
      aside={
        <span className="ml-auto text-sm text-muted-foreground">
          {tried ? (
            <FormMessage kind="error">{t.left(gaps.length)}</FormMessage>
          ) : (
            t.left(gaps.length)
          )}
        </span>
      }
    >
      {groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-1.5">
          <h4 className="text-body-sm text-muted-foreground">{group.title}</h4>
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {group.lines.map((gap) => (
              <li
                key={gap.key}
                className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2"
              >
                {titleId && gap.key.startsWith("blocker:provisional-") ? (
                  <TitleNameField
                    projectId={projectId}
                    titleId={titleId}
                    required
                    submitLabel={naming.submit}
                    done={naming.named}
                  />
                ) : (
                  <>
                    <span className="min-w-0 text-body-sm font-medium">
                      {gap.label}
                    </span>
                    <span className="flex flex-wrap items-center gap-2">
                      {gap.waive && (
                        <ContractWaiverButtons
                          projectId={projectId}
                          gaps={gap.waive}
                        />
                      )}
                      <Gesture projectId={projectId} gap={gap} goTo={goTo} />
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </StepSection>
  );
}

function Gesture({
  projectId,
  gap,
  goTo,
}: {
  projectId: string;
  gap: DossierGap;
  goTo: (key: string) => void;
}) {
  const { fill, check, href } = gap;
  if (fill?.kind === "isrc") {
    const isrc = fr.masterPage.codes.isrc;
    return (
      <div className="flex w-52 max-w-full">
        <SavedInput
          id={`gap-isrc-${fill.masterId}`}
          label={isrc.label(fill.title)}
          value=""
          placeholder={isrc.placeholder}
          maxLength={40}
          className="font-mono"
          doneMessage={isrc.saved}
          onSave={async (code) => {
            const parsed = parseMasterCode("isrc", code);
            if (!parsed.ok) return parsed;
            return saveMasterCode({
              masterId: fill.masterId,
              kind: "isrc",
              code,
            });
          }}
        />
      </div>
    );
  }
  if (fill?.kind === "pline") {
    const { masterId } = fill;
    const names = fr.masterPage.rights.fields;
    const d = fr.masterPage.overview.dossier;
    return (
      <div className="flex w-96 max-w-full items-start gap-2">
        <SavedInput
          id={`gap-pline-holder-${masterId}`}
          label={names.rightsHolder}
          placeholder={names.rightsHolder}
          value={fill.holder ?? ""}
          maxLength={200}
          doneMessage={d.pLineSaved}
          onSave={(holder) => savePLine({ masterId, holder })}
        />
        <div className="flex w-24 shrink-0">
          <SavedInput
            id={`gap-pline-year-${masterId}`}
            label={names.rightsYear}
            placeholder={d.year}
            value={fill.year ? String(fill.year) : ""}
            inputMode="numeric"
            maxLength={4}
            doneMessage={d.pLineSaved}
            onSave={(year) => savePLine({ masterId, year })}
          />
        </div>
      </div>
    );
  }
  if (check) return <MarkCompliant projectId={projectId} check={check} />;
  const label = gap.key.startsWith("check:") ? t.check : t.fill;
  const name = `${label} : ${gap.label}`;
  return href ? (
    <ViewLink
      href={href}
      aria-label={name}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      {label}
    </ViewLink>
  ) : (
    <Button
      variant="outline"
      size="sm"
      aria-label={name}
      onClick={() => goTo(gap.key)}
    >
      {label}
    </Button>
  );
}

function MarkCompliant({
  projectId,
  check,
}: {
  projectId: string;
  check: CheckKey;
}) {
  const releaseId = useDistributionRelease();
  const { pending, error, run } = useWriteSubmit(
    undefined,
    fr.distributionJourney.checks.recorded,
  );
  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="outline"
        size="sm"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() =>
          run(() =>
            recordDistributionCheck({
              projectId,
              releaseId,
              key: check,
              result: "compliant",
              note: "",
            }),
          )
        }
      >
        {t.compliant}
      </Button>
      <FormMessage kind="error">{error}</FormMessage>
    </div>
  );
}
