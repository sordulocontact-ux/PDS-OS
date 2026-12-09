import { Suspense } from "react";

import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { SonsQuestionsLoaded } from "@/components/legal/sons/sons-loaded";
import { SonsLoading } from "@/components/legal/sons/sons-loading";

/** The Dossier's questions: « Questions sur les sons » of a collective,
 * « Questions » of a project of its own (one model since 04/12/2026, Sacha:
 * « aligne le simple sur le collectif »): each son or title with a card per
 * person (proto « Cartes »), the project's questions in lines, its cards
 * read behind their placeholder. No question asked by PO: the AI only in
 * « Dicter ou coller ». */
export function FramingStep({ projectId }: { projectId: string }) {
  return (
    <LegalStepFrame projectId={projectId} stepKey="framing">
      <Suspense fallback={<SonsLoading />}>
        <SonsQuestionsLoaded projectId={projectId} />
      </Suspense>
    </LegalStepFrame>
  );
}
