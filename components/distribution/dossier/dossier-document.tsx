import { IconShieldCheck } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { CheckLineRow } from "@/components/distribution/dossier/check-line";
import type { CheckLine } from "@/components/distribution/dossier/checks-block";
import {
  DossierFieldCard,
  ItemCard,
  type FieldContext,
} from "@/components/distribution/dossier/dossier-fields";
import { DossierPricing } from "@/components/distribution/dossier/dossier-pricing";
import { ParamCard } from "@/components/distribution/dossier/param-card";
import { DocumentCard } from "@/components/ui/document-card";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { PdfExportButton } from "@/components/ui/pdf-export-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { ToneCallout } from "@/components/ui/tone-callout";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import type { CheckKey } from "@/lib/distribution/checks";
import type { DossierSection } from "@/lib/distribution/delivery-file";
import type { ReadinessItem, SourceModule } from "@/lib/distribution/readiness";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import type { Tone } from "@/lib/ui/state-tones";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.dossier;
const doc = fr.distributionJourney.doc;

// The check at the foot of the section it checks (« Dans le document »).
const CHECKS_OF: Record<string, CheckKey[]> = {
  release: ["identity"],
  tracks: ["audio", "identifiers"],
  artwork: ["visual"],
  territories: ["rights"],
  pricing: ["calendar"],
};
// Where an element of the Préparation that is not a value goes.
const SECTION_OF: Record<SourceModule, string> = {
  project: "release",
  catalog: "tracks",
  master: "tracks",
  design: "artwork",
  legal: "territories",
};

export type DossierDocumentProps = {
  projectId: string;
  projectTitle: string;
  number: number;
  stateLine: string;
  pill: { tone: Tone; label: string };
  sections: DossierSection[];
  // The live dossier being prepared (parameters editable by the owner).
  edit: boolean;
  // A version's snapshot is read as it was: no blocker, no extra element.
  live: boolean;
  fields: FieldContext;
  checks: CheckLine[];
  checksEditable: boolean;
  coverFromTitle: boolean;
  validatorName: string | null;
  // « Juridique › Prêt pour la sortie », what the deposit waits for.
  legal: {
    value: string;
    source: string | null;
    done: boolean;
    href: string | null;
  } | null;
  change?: { tone: "info" | "warning"; text: string } | null;
  failed: boolean;
};

/**
 * The delivery file as a document of cards (audit du 04/12/2026, lot 7):
 * Sortie, Pistes, Visuel, Territoires et droits, Prix et dates; the
 * Préparation's blockers as slots in their place, the parameters as cards
 * opened on place, each check at the foot of the section it checks. No
 * « libellé | valeur » grid, a ⓘ only where the source teaches something.
 */
export function DossierDocument(props: DossierDocumentProps) {
  const { fields } = props;
  const keys = new Set(
    props.sections.flatMap((s) =>
      s.groups.flatMap((g) => g.fields.map((f) => f.key)),
    ),
  );
  const extras = props.live
    ? fields.items.filter(
        (i) => !keys.has(i.key) && (i.blocking || fields.blockers.has(i.key)),
      )
    : [];
  const extrasOf = (section: string): ReadinessItem[] =>
    extras.filter((i) => SECTION_OF[i.module] === section);
  const check = (key: CheckKey) => {
    const line = props.checks.find((c) => c.key === key);
    return line ? (
      <CheckLineRow
        key={key}
        projectId={props.projectId}
        check={line}
        editable={props.checksEditable}
        coverFromTitle={props.coverFromTitle}
      />
    ) : null;
  };
  const p = fields.params;
  const body = (section: DossierSection): ReactNode => {
    const plain = () =>
      section.groups.map((g) => (
        <div key={g.key} className="flex flex-col gap-2">
          {section.groups.length > 1 && g.title && (
            <span className="text-caption text-[color:var(--text-tertiary)]">
              {g.title}
            </span>
          )}
          <FactCards>
            {g.fields.map((f) => (
              <DossierFieldCard
                key={`${f.key}-${f.label}`}
                field={f}
                ctx={fields}
              />
            ))}
            {g === section.groups[section.groups.length - 1] &&
              extrasOf(section.key).map((i) => (
                <ItemCard key={i.key} item={i} ctx={fields} />
              ))}
          </FactCards>
        </div>
      ));
    // The cover is chosen among the Conception's sheets; with none yet, its
    // slot says where it is delivered (one card, never two).
    if (
      section.key === "artwork" &&
      props.edit &&
      !props.coverFromTitle &&
      p.sheets.length > 0
    )
      return (
        <FactCards>
          <ParamCard
            data={p}
            field="cover"
            hint={fields.items.find((i) => i.key === "cover")?.source}
            alsoKey={
              !p.cover && fields.blockers.has("cover")
                ? "blocker:cover"
                : undefined
            }
          />
          {/* Chosen but not delivered yet: where it is delivered. */}
          {p.cover &&
            fields.blockers.has("cover") &&
            section.groups
              .flatMap((g) => g.fields)
              .filter((f) => f.key === "cover")
              .map((f) => (
                <DossierFieldCard key={f.key} field={f} ctx={fields} />
              ))}
          {extrasOf("artwork").map((i) => (
            <ItemCard key={i.key} item={i} ctx={fields} />
          ))}
        </FactCards>
      );
    if (section.key === "territories")
      return (
        <FactCards>
          {props.edit && <ParamCard data={p} field="territories" />}
          {section.groups
            .flatMap((g) => g.fields)
            .filter((f) => !(props.edit && f.key === "territories"))
            .map((f) => (
              <DossierFieldCard
                key={`${f.key}-${f.label}`}
                field={f}
                ctx={fields}
              />
            ))}
          {extrasOf("territories").map((i) => (
            <ItemCard key={i.key} item={i} ctx={fields} />
          ))}
          {props.legal && (
            <LegalCard legal={props.legal} canGo={fields.canGo} />
          )}
        </FactCards>
      );
    if (section.key === "pricing")
      return (
        <DossierPricing
          sections={props.sections}
          edit={props.edit}
          params={p}
          validatorName={props.validatorName}
        />
      );
    return plain();
  };
  return (
    <DocumentCard
      name={t.document(props.number)}
      line={props.stateLine}
      action={
        <span className="flex flex-wrap items-center gap-3">
          <StatusBadge tone={props.pill.tone}>{props.pill.label}</StatusBadge>
          <PdfExportButton
            href={routes.projectDistributionDossierPdf(props.projectId)}
            fileName={t.pdfFileName(props.projectTitle, props.number)}
            label={t.pdf}
            pendingLabel={t.pdfPending}
            failedLabel={t.pdfFailed}
            variant="outline"
          />
        </span>
      }
      change={props.change?.text}
    >
      <div className="flex flex-col gap-6 px-3.5 py-4 modern:px-4">
        {props.failed && (
          <ToneCallout tone="danger">
            {fr.distribution.readiness.failed}
          </ToneCallout>
        )}
        {props.sections
          .filter((s) => s.key !== "notes")
          .map((s) => (
            <section key={s.key} className="flex flex-col gap-3">
              <h3 className="text-caption text-[color:var(--text-secondary)]">
                {s.key === "tracks" && s.groups.length < 2
                  ? doc.sections.track
                  : doc.sections[s.key]}
              </h3>
              {body(s)}
              <div className="flex flex-col">
                {(CHECKS_OF[s.key] ?? []).map(check)}
              </div>
            </section>
          ))}
      </div>
    </DocumentCard>
  );
}

function LegalCard({
  legal,
  canGo,
}: {
  legal: NonNullable<DossierDocumentProps["legal"]>;
  canGo: boolean;
}) {
  return (
    <FactCard
      icon={IconShieldCheck}
      label={doc.legalReady}
      value={legal.value}
      badge={legal.source ? <FactSourceHint label={legal.source} /> : undefined}
      action={
        !legal.done && legal.href && canGo ? (
          <ViewLink
            href={legal.href}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ButtonRoll>{doc.goTo.legal}</ButtonRoll>
          </ViewLink>
        ) : undefined
      }
    />
  );
}
