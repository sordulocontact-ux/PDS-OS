"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { DecisionPanel } from "@/components/ui/decision-panel";
import { DocumentCard } from "@/components/ui/document-card";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import { TemplateResend } from "@/components/legal/contracts/template-resend";
import { ReturnCallout } from "@/components/ui/return-callout";
import { routes } from "@/lib/auth/redirects";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { decideTemplateRequest } from "@/lib/legal/contracts/template-request-actions";
import type { TemplateRequest } from "@/lib/legal/contracts/template-requests";

const fr = { legalDocuments };

/**
 * The template asked for a person, on their card in « Accords » (audit du
 * Juridique du 04/12/2026, BL4: it was decided only at the Confirmation,
 * frozen once confirmed). The direction reads it as a document — whom it
 * applies to, who asked it for whom, what it fills — and decides at its
 * foot, « Valider le modèle » or « Refuser le modèle » with what is wrong;
 * anyone else reads whom it waits for. Refused: the direction's words,
 * signed, until a new template is chosen (« ⋯ › Changer l'accord »).
 */
export function TemplateRequestBlock({
  projectId,
  request,
  canValidate,
  organizationId = null,
}: {
  projectId: string;
  request: TemplateRequest;
  canValidate: boolean;
  direction: string;
  // Refused: whoever asked sends a new version (proto validé le 07/12/2026).
  organizationId?: string | null;
}) {
  const t = fr.legalDocuments.template;
  if (request.refusal)
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <ReturnCallout
          by={request.refusal.by}
          outcome={t.refuseVerb}
          note={request.refusal.reason}
        />
        {!canValidate && organizationId && (
          <TemplateResend
            projectId={projectId}
            organizationId={organizationId}
            request={request}
          />
        )}
      </div>
    );
  // Whom it waits for is said by the person's card.
  if (!canValidate) return null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <DocumentCard
        name={request.name}
        line={t.toValidateState}
        action={
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={routes.contractTemplate(request.seriesId)} />}
          >
            {t.view}
          </Button>
        }
      >
        <div className="p-4">
          <FactCards>
            <FactCard label={t.appliesTo} value={request.roles.join(", ")} />
            <FactCard
              label={t.askedBy}
              value={request.createdBy}
              note={t.askedFor(request.forName)}
            />
            {request.fields.length > 0 && (
              <FactCard
                label={t.fills}
                value={request.fields.join(", ")}
                prose
              />
            )}
          </FactCards>
        </div>
      </DocumentCard>
      <DecisionPanel
        id={`template-${request.id}`}
        title={null}
        // What is wrong is asked after « Refuser le modèle », in its modal
        // (proto validé le 07/12/2026), never a field at rest.
        reasonInDialog
        commentLabel={t.refuseWhy}
        outcomes={[
          { kind: "approve", label: t.validate, done: t.validated },
          { kind: "refuse", label: t.refuse, done: t.refused },
        ]}
        onDecide={(kind, comment) =>
          decideTemplateRequest(projectId, request.id, kind, comment)
        }
      />
    </div>
  );
}
