"use client";

import { useState } from "react";

import { BriefCards } from "@/components/framing/brief/brief-cards";
import { BriefDocument } from "@/components/ui/brief-document";
import { DocumentSection } from "@/components/ui/document-section";
import type { BriefFieldKey, BriefModel } from "@/lib/framing/brief-form";
import type { PlancheDeadline } from "@/lib/framing/deadline-planche";
import type { Tone } from "@/lib/ui/state-tones";

/**
 * A version of the Brief de cadrage read as a document (Sacha 04/12/2026:
 * the direction reads it as a document, its decision at the bottom): the
 * shared `BriefDocument` — name, state, « Copier le lien » and « Télécharger
 * le PDF » in its head —, each section a `DocumentSection` of fact cards
 * (BriefCards, read-only: a source behind ⓘ), the deadlines on the Planche
 * when the version is still the live one (`deadlines`), then `footer` (the
 * decision, when it is the viewer's).
 */
export function BriefRead({
  projectId,
  model,
  title,
  status,
  actions,
  changes,
  footer,
  deadlines,
}: {
  projectId: string;
  model: BriefModel;
  deadlines?: { items: PlancheDeadline[]; release: string | null } | null;
  title: string;
  status: { tone: Tone; label: string };
  actions?: React.ReactNode;
  changes?: string | null;
  footer?: React.ReactNode;
}) {
  const [openKey, setOpenKey] = useState<BriefFieldKey | null>(null);
  return (
    <BriefDocument
      title={title}
      status={status}
      actions={actions}
      changes={changes}
      footer={footer}
    >
      <BriefCards
        model={model}
        projectId={projectId}
        editable={false}
        deadlines={deadlines}
        openKey={openKey}
        onOpen={setOpenKey}
        sectionWrap={(section, body) => (
          <DocumentSection
            id={`brief-doc-${section.key}`}
            title={section.title}
          >
            {body}
          </DocumentSection>
        )}
      />
    </BriefDocument>
  );
}
