"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { NewTemplateDialog } from "@/components/legal/contracts/new-template-dialog";
import { Button } from "@/components/ui/button";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { ContractType } from "@/lib/contracts/types";
import type { ContractLanguage } from "@/lib/legal/contracts/language";
import type { TemplateRequest } from "@/lib/legal/contracts/template-requests";
import type { FormRole } from "@/lib/legal/forms/definition";

const fr = { legalDemarches };

/**
 * « Envoyer une nouvelle version du modèle » under the direction's refusal
 * (proto du Juridique validé le 07/12/2026): the template form, in the
 * refused template's series, asked again of the direction for this person.
 */
export function TemplateResend({
  projectId,
  organizationId,
  request,
}: {
  projectId: string;
  organizationId: string;
  request: TemplateRequest;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button className="self-start" onClick={() => setOpen(true)}>
        {fr.legalDemarches.todo.resendTemplate}
      </Button>
      <NewTemplateDialog
        open={open}
        onOpenChange={setOpen}
        organizationId={organizationId}
        roles={[]}
        request={{ projectId, key: request.key, name: request.forName }}
        series={{ id: request.seriesId, name: request.name }}
        from={{
          type: request.draft.type as ContractType,
          roles: request.draft.roles as FormRole[],
          usage: request.draft.usage,
          body: request.draft.body,
          ...(request.draft.language
            ? { language: request.draft.language as ContractLanguage }
            : {}),
        }}
        onDone={() => router.refresh()}
      />
    </>
  );
}
