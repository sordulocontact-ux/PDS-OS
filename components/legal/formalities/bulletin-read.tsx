import { StepSection } from "@/components/shell/journey/step-section";
import { buttonVariants } from "@/components/ui/button";
import { PdfExportButton } from "@/components/ui/pdf-export-button";
import { textLinkClass } from "@/components/ui/text-link";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalClearance } from "@/lib/i18n/fr/legal-clearance";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import {
  readCreators,
  readPhonoSplit,
  readPublishers,
} from "@/lib/legal/formalities/participants";
import type {
  FormalityView,
  TitleFormality,
} from "@/lib/legal/formalities/types";
import {
  WORK_KEYS,
  workLabel,
  workText,
} from "@/lib/legal/formalities/work-facts";
import { cn } from "@/lib/utils";
import { formatDay } from "@/lib/utils/day";
import { fileNamePart } from "@/lib/utils/file-name-part";

import { BulletinActions } from "./bulletin-actions";
import { BulletinPeople } from "./bulletin-people";
import { DepDrShares } from "./dep-dr-field";
import { WorkFact, WorkGrid } from "./work-fact";

const fr = { legalBulletin, legalClearance, legalDocuments, legalFormalities };

/** Where a generated bulletin stands, in a few words. */
function headingOf(f: FormalityView): string {
  const h = fr.legalBulletin.heading;
  // Never « prête à signer » under a title it no longer has.
  if (
    f.staleTitle &&
    ["document_ready", "signatures_pending", "ready_to_submit"].includes(
      f.status,
    )
  )
    return h.renamed;
  const day = (value: string | null) =>
    value ? formatDay(value, { weekday: false }) : "";
  switch (f.status) {
    case "submitted":
      return h.submitted(day(f.submittedAt));
    case "processing":
      return h.processing;
    case "completed":
      return h.completed(day(f.completedAt));
    case "rejected":
      return h.rejected(day(f.rejectedAt));
    default: {
      if (f.partialReason) return h.partial;
      const signed = f.signatures.filter((s) => s.status === "signed").length;
      if (signed === 0 && f.signatures.length > 0) return h.ready;
      return signed === f.signatures.length
        ? h.signed
        : h.signatures(signed, f.signatures.length);
    }
  }
}

/**
 * A generated bulletin, read on the page (proto V2, Sacha 02/01/2027):
 * where it stands with the one thing left to do beside it and its documents
 * as links, then who takes part, then the work.
 */
export function BulletinRead({
  projectId,
  projectTitle,
  title,
  f,
  direction,
}: {
  projectId: string;
  projectTitle: string;
  title: TitleFormality;
  f: FormalityView;
  direction: string;
}) {
  const t = fr.legalBulletin;
  const b = fr.legalDocuments.bulletin;
  const latest = f.documents[0];
  const proof = (url: string | null, label: string) =>
    url && (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className={cn(buttonVariants({ variant: "link" }), textLinkClass)}
      >
        {label}
      </a>
    );
  const value = (key: string) => f.values[key]?.value;
  const depDr = value("dep_dr") as { choice?: string; rule?: string } | null;
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <StepSection
          title={headingOf(f)}
          aside={
            latest && latest.version > 1 ? (
              <span className="text-caption text-muted-foreground">
                {fr.legalFormalities.page.version(latest.version)}
              </span>
            ) : undefined
          }
          className="gap-0"
        >
          <div className="flex flex-wrap gap-x-4">
            {latest && (
              <PdfExportButton
                href={routes.formalityDocumentPdf(f.id, latest.version)}
                fileName={b.fileName(
                  fileNamePart(title.title, "Titre"),
                  latest.version,
                )}
                label={t.docs.bulletin}
                pendingLabel={b.pdfPending}
                failedLabel={b.pdfFailed}
                variant="link"
              />
            )}
            {proof(f.submissionFileUrl, t.docs.deposit)}
            {proof(f.completionFileUrl, t.docs.registration)}
          </div>
        </StepSection>
        <BulletinActions
          projectId={projectId}
          masterId={title.masterId}
          f={f}
        />
      </div>
      {f.staleTitle && (
        <ToneCallout tone="warning">
          {t.renamed(f.staleTitle, title.title)}
        </ToneCallout>
      )}
      <BulletinPeople
        projectId={projectId}
        projectTitle={projectTitle}
        f={f}
        direction={direction}
      />
      <StepSection title={t.work.title}>
        <WorkGrid>
          {WORK_KEYS.map((key) => {
            const text = workText(key, value(key));
            if (!text) return null;
            return (
              <WorkFact
                key={key}
                label={workLabel(key)}
                info={
                  key === "dep_dr" ? fr.legalFormalities.sharing.info : null
                }
              >
                {text}
                {key === "dep_dr" && (
                  <DepDrShares
                    shared={{
                      creators: readCreators(value("creators")),
                      publishers: readPublishers(value("publishers")),
                      split: readPhonoSplit(value("phono_split")),
                    }}
                    choice={depDr?.choice ?? ""}
                    rule={depDr?.rule ?? null}
                  />
                )}
              </WorkFact>
            );
          })}
          <WorkFact label={fr.legalFormalities.page.borrowings}>
            {title.borrowings.length === 0
              ? t.work.noBorrowing
              : title.borrowings.map((x) => `« ${x.work} »`).join(", ")}
          </WorkFact>
        </WorkGrid>
      </StepSection>
    </>
  );
}
