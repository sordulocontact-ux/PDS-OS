import { BriefDocument } from "@/components/ui/brief-document";
import type { BriefModel } from "@/lib/framing/brief-form";
import type { Tone } from "@/lib/ui/state-tones";

import { FramingSheet } from "./framing-sheet";

/**
 * A version of the Brief de cadrage read as a document (Sacha 04/12/2026:
 * the direction reads it as a document, its decision at the bottom): the
 * shared `BriefDocument` — name, state, « Copier le lien » and « Télécharger
 * le PDF » in its head —, inside it the Brief read back exactly as its
 * author saw it at the end of the conversation (FramingSheet, the
 * hierarchised document of Ibé's D3, 14/12/2026), then `footer` (the
 * decision, when it is the viewer's).
 */
export function BriefRead({
  model,
  title,
  status,
  actions,
  changes,
  footer,
  cover,
  kind,
  name,
}: {
  model: BriefModel;
  title: string;
  status: { tone: Tone; label: string };
  actions?: React.ReactNode;
  changes?: string | null;
  footer?: React.ReactNode;
  cover: React.ReactNode;
  kind: string;
  name: string;
}) {
  return (
    <BriefDocument
      title={title}
      status={status}
      actions={actions}
      changes={changes}
      footer={footer}
    >
      <div className="py-3">
        <FramingSheet model={model} cover={cover} kind={kind} name={name} />
      </div>
    </BriefDocument>
  );
}
