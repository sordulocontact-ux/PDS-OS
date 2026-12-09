import { EvidenceActions } from "@/components/activations/evidence/evidence-actions";
import { IconNewspaper } from "@/components/icons/newspaper";
import { ButtonRoll, buttonVariants } from "@/components/ui/button";
import { DocumentCard } from "@/components/ui/document-card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { TargetRecord } from "@/lib/activations/targets";
import type { EvidenceRecord } from "@/lib/activations/types";
import { activationPress } from "@/lib/i18n/fr/activation-press";
import { activations } from "@/lib/i18n/fr/activations";
import { formatShortDay } from "@/lib/utils/day";

import { AddCoverageButton } from "./add-coverage-button";

const fr = { activationPress, activations };

const t = fr.activationPress.coverage;

/**
 * The coverage of a press campaign in « Mesurer » (Sacha, 07/12/2026: a
 * publication, not a person): one card per article, interview, radio
 * broadcast or review — the press icon, never a person's initials —, its
 * media, « Interview · 19/01 », Déclarée / Vérifiée, « Ouvrir » when it has
 * a link, « Vérifier » for whoever writes or validates the campaign; then
 * « Ajouter une retombée ».
 */
export function CoverageSection({
  projectId,
  activationId,
  coverage,
  targets,
  canWrite,
  canVerify,
  today,
}: {
  projectId: string;
  activationId: string;
  // The campaign's live coverage (not withdrawn), oldest first.
  coverage: EvidenceRecord[];
  targets: TargetRecord[];
  canWrite: boolean;
  canVerify: boolean;
  today: string;
}) {
  const media = (id: string | null) =>
    targets.find((x) => x.id === id)?.contactName ?? fr.activations.system;
  return (
    <div className="flex flex-col gap-2">
      {coverage.map((e) => {
        const verified = e.checks[0]?.result === "verified";
        const what = e.coverageType
          ? t.types[e.coverageType]
          : fr.activations.evidence.kinds[e.kind];
        return (
          <DocumentCard
            key={e.id}
            icon={IconNewspaper}
            name={media(e.targetId)}
            line={
              e.declaredOn
                ? t.line(what, formatShortDay(e.declaredOn, { bare: true }))
                : what
            }
            action={
              <span className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={verified ? "success" : "neutral"}>
                  {verified ? t.verified : t.declared}
                </StatusBadge>
                {e.url && (
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <ButtonRoll>{t.open}</ButtonRoll>
                  </a>
                )}
                {!verified && (canVerify || canWrite) && (
                  <EvidenceActions
                    projectId={projectId}
                    evidenceId={e.id}
                    canVerify
                    canWithdraw={canWrite}
                    linkless={!e.url && !e.fileId}
                  />
                )}
              </span>
            }
          />
        );
      })}
      {canWrite && (
        <AddCoverageButton
          projectId={projectId}
          activationId={activationId}
          media={targets.map((x) => ({ targetId: x.id, name: x.contactName }))}
          today={today}
        />
      )}
    </div>
  );
}
