"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { AttachAudioForm } from "@/components/legal/steps/attach-audio-form";
import { AttachCatalogTitleForm } from "@/components/projects/titles/title-forms";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { routes } from "@/lib/auth/redirects";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";

const fr = { legalDemarches };

type Way = "catalog" | "audio";

/**
 * « Rattacher au Catalogue » in a collective's Juridique (§ 3.6 of Ibé's
 * 18/11), redone on Sacha's 28/11/2026, then on 17/12/2026 (« simplifier la
 * vie de l'utilisateur »): one question, its two real answers. « Oui, il y
 * est »: the title of the Catalogue chosen as it is. « Non, pas encore »: one
 * form on this same screen (AttachAudioForm) that names the title, takes its
 * audio and asks its state. Either way the Juridique then opens on the
 * title's next step (its entry with `?titre=`), when the user continues.
 */
export function AttachTitlePanel({
  projectId,
  titleId,
  organizationId,
  masterOptions,
}: {
  projectId: string;
  titleId: string;
  organizationId: string;
  masterOptions: Record<string, string>;
}) {
  const t = fr.legalDemarches.attach;
  const router = useRouter();
  const [way, setWay] = useState<Way | null>(null);
  const [round, setRound] = useState(0);
  const next = () =>
    router.push(`${routes.projectLegal(projectId)}?titre=${titleId}`);
  // The question and its two choices the page's width, as the drop zone;
  // the short fields at their own size (Sacha, 17/12/2026).
  return (
    <div className="flex flex-col gap-5">
      <ChoiceCards<Way>
        name={`attach-${titleId}`}
        legend={t.question}
        columns={2}
        value={way}
        onChange={setWay}
        choices={[
          { value: "catalog", label: t.inCatalogue, hint: t.inCatalogueHint },
          { value: "audio", label: t.audio, hint: t.audioHint },
        ]}
      />
      {way === "catalog" && (
        <AttachCatalogTitleForm
          key={round}
          projectId={projectId}
          titleId={titleId}
          masterOptions={masterOptions}
          inline
          onDone={() => {
            setRound((n) => n + 1);
            next();
          }}
        />
      )}
      {way === "audio" && (
        <AttachAudioForm
          projectId={projectId}
          titleId={titleId}
          organizationId={organizationId}
          onContinue={next}
        />
      )}
    </div>
  );
}
