import { BriefDocument } from "@/components/ui/brief-document";
import { PdfExportButton } from "@/components/ui/pdf-export-button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import type { StrategyDocument } from "@/lib/strategy/documents/queries";
import type { Tone } from "@/lib/ui/state-tones";

import { BriefDecide } from "./brief-gestures";
import { BriefPlanningRead } from "./brief-planning-read";
import { MarketingSheet } from "./marketing-sheet";

const t = marketingStrategy;

const stateTone: Record<StrategyDocument["state"], Tone> = {
  pending: "neutral",
  sent: "warning",
  approved: "success",
  changes_requested: "warning",
  superseded: "neutral",
};

/**
 * The Brief de sortie read as a document (Sacha 04/12/2026: « il faudrait
 * lui mettre en composant document à Claire Morel »), by who validates it,
 * then by everyone once it is sent or validated: the shared `BriefDocument`
 * — its name, its state, « Exporter en PDF » in its head —, inside it the
 * Brief read back as its author saw it (MarketingSheet, the hierarchised
 * document of Ibé's D3, 14/12/2026) and its rétroplanning as a section of
 * the document, a line per action (BriefPlanningRead, Sacha 17/12/2026:
 * no longer the frieze, read only), and under the
 * reading the decision (« Valider la stratégie », « Demander une
 * modification » with its reason) when it is the viewer's to take. Sent or
 * validated, it shows the version as it was sent (`brief.frozen`), not the
 * live lines: an action added to the plan since was not validated by the
 * direction (Sacha 30/12/2026).
 */
export function BriefReadDoc({
  projectId,
  projectTitle,
  brief: live,
  document: latest,
  mineToDecide,
  cover,
}: {
  projectId: string;
  projectTitle: string;
  brief: BriefData;
  document: StrategyDocument;
  mineToDecide: boolean;
  cover: React.ReactNode;
}) {
  const brief: BriefData = { ...live, ...live.frozen };
  const changes =
    latest.state === "changes_requested" && latest.changeComment
      ? t.note(
          latest.reviews.find((r) => r.state === "changes_requested")?.name ??
            t.direction,
          latest.changeComment,
        )
      : null;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {changes && (
        <ToneCallout tone="warning" role="note">
          {changes}
        </ToneCallout>
      )}
      <BriefDocument
        title={t.doc.title(latest.version)}
        status={{
          tone: stateTone[latest.state],
          label: t.doc.states[latest.state],
        }}
        actions={
          <PdfExportButton
            href={routes.projectMarketingPdf(projectId)}
            fileName={t.pdf.fileName(projectTitle)}
            label={t.export}
            pendingLabel={t.pdf.pending}
            failedLabel={t.pdf.failed}
            variant="outline"
            size="sm"
          />
        }
        footer={
          mineToDecide ? (
            <BriefDecide
              projectId={projectId}
              documentId={latest.id}
              count={brief.rows.length}
            />
          ) : null
        }
      >
        <div className="flex min-w-0 flex-col gap-6 py-3">
          <MarketingSheet brief={brief} cover={cover} name={projectTitle} />
          <BriefPlanningRead rows={brief.rows} releases={brief.releases} />
        </div>
      </BriefDocument>
    </div>
  );
}
