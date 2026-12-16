import { BriefDocument } from "@/components/ui/brief-document";
import { PdfExportButton } from "@/components/ui/pdf-export-button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { BoardView } from "@/lib/ui/planche/view";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import type { StrategyDocument } from "@/lib/strategy/documents/queries";
import type { Tone } from "@/lib/ui/state-tones";

import { BriefDecide } from "./brief-gestures";
import { BriefPlanche } from "./brief-planche";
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
 * document of Ibé's D3, 14/12/2026) and the same Planche, read only
 * (zoomable, nothing moves: proto « Planche 3 », côté Claire), and under the
 * reading the decision (« Valider la stratégie », « Demander une
 * modification » with its reason) when it is the viewer's to take.
 */
export function BriefReadDoc({
  projectId,
  projectTitle,
  brief,
  document: latest,
  mineToDecide,
  view = null,
  cover,
}: {
  projectId: string;
  projectTitle: string;
  brief: BriefData;
  document: StrategyDocument;
  mineToDecide: boolean;
  view?: BoardView | null;
  cover: React.ReactNode;
}) {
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
          <BriefPlanche
            projectId={projectId}
            rows={brief.rows}
            releases={brief.releases}
            editable={false}
            view={view}
          />
        </div>
      </BriefDocument>
    </div>
  );
}
