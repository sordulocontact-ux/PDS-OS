import {
  BulletinDownload,
  bulletinGenerated,
} from "@/components/legal/formalities/bulletin-download";
import { DossierForm } from "@/components/legal/formalities/dossier-form";
import { OpenFormalityButton } from "@/components/legal/formalities/open-formality-button";
import { SignaturesSection } from "@/components/legal/formalities/signatures-section";
import { StepsPanel } from "@/components/legal/formalities/steps-panel";
import { DocumentCard } from "@/components/ui/document-card";
import { Fold } from "@/components/ui/fold";
import { FILLING } from "@/lib/legal/formalities/editable";
import { bulletinSummary } from "@/lib/legal/formalities/summary";
import { StatusBadge } from "@/components/ui/status-badge";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type { TitleFormality } from "@/lib/legal/formalities/types";
import { formalityTone } from "@/lib/ui/state-tones";
import { formatInstant } from "@/lib/utils/instant";

const fr = { legalDocuments, legalFormalities };

// Generated and waiting for its signatures or its deposit: read open.
const READ_OPEN = ["document_ready", "signatures_pending", "ready_to_submit"];

/** One title's SACEM 725, a document (Sacha, 09/11/2026: « pour la SACEM
 * c'est un peu un document ») — one `DocumentCard` per title: in its head
 * the title, the bulletin, when it was generated, where it stands and
 * « Télécharger »; in its body the dossier in its five sections — each miss
 * on its own line (JUR-02) —. Under the card, not in it (Sacha,
 * 10/11/2026): the signatures, each signer's link card as on the Master,
 * then what follows (partial declaration, deposit, answer). */
export function FormalityCard({
  projectId,
  projectTitle,
  title,
  direction,
  locked = false,
}: {
  projectId: string;
  projectTitle: string;
  title: TitleFormality;
  direction: string;
  // Its step waits for another (« Se débloque après … », said once above):
  // no « Ouvrir la formalité » to show greyed (Sacha, 17/12/2026).
  locked?: boolean;
}) {
  const t = fr.legalFormalities;
  const f = title.formality;
  const editing = Boolean(f && FILLING.includes(f.status));
  return (
    // A document being composed: narrower than the page and centred, its
    // fields full width inside it (Sacha, 21/12/2026).
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <DocumentCard
        name={title.title}
        line={[t.definitions.SACEM_725_EDITED_WORK, f && bulletinGenerated(f)]
          .filter(Boolean)
          .join(" · ")}
        // Folded, a bulletin still says where it stands; folded on arrival
        // (Sacha, 10/11/2026), its signatures and next step read under it.
        collapsible
        defaultOpen={Boolean(f) && (editing || READ_OPEN.includes(f!.status))}
        action={
          f ? (
            <span className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={formalityTone[f.status]}>
                {t.statuses[f.status]}
              </StatusBadge>
              <BulletinDownload title={title.title} f={f} />
            </span>
          ) : locked ? null : (
            <OpenFormalityButton
              projectId={projectId}
              masterId={title.masterId}
            />
          )
        }
      >
        {f && (
          // `section-card`: the pieces inside drop their own frame, as in a
          // section card.
          <div className="section-card flex flex-col gap-6 p-4 md:p-6">
            {(f.submittedAt || f.completedAt) && (
              <div className="flex flex-wrap items-center gap-2">
                {f.submittedAt && (
                  <span className="text-sm text-muted-foreground">
                    {t.page.submittedNote(formatInstant(f.submittedAt))}
                  </span>
                )}
                {f.completedAt && (
                  <span className="text-sm text-muted-foreground">
                    {t.page.completed(formatInstant(f.completedAt))}
                  </span>
                )}
              </div>
            )}
            {f.status === "rejected" && (
              <ToneCallout tone="danger">
                {t.page.rejected(
                  f.rejectedAt ? formatInstant(f.rejectedAt) : "",
                  f.rejectionReason ?? "",
                )}
              </ToneCallout>
            )}
            {f.reopened.length > 0 && (
              <ToneCallout tone="warning">
                {t.page.reopened(
                  f.reopened.map((k) => t.fields[k] ?? k).join(", "),
                )}
              </ToneCallout>
            )}
            {f.partialReason && (
              <ToneCallout tone="neutral">
                {t.page.partialDone(f.partialReason)}
              </ToneCallout>
            )}
            {/* Being filled: the dossier, « À décider » first. Generated:
                the bulletin read as a document, the dossier behind « Modifier
                le bulletin », which warns that the signatures will no longer
                count (audit du Juridique du 04/12/2026, lot 5). */}
            {editing ? (
              <DossierForm projectId={projectId} title={title} />
            ) : (
              <>
                <div className="flex flex-col gap-3 text-body-md leading-relaxed">
                  {bulletinSummary(f.values).map((line) => (
                    <p key={line.label}>
                      <b className="font-semibold">{line.label}</b> {line.text}
                    </p>
                  ))}
                </div>
                <Fold summary={t.summary.edit}>
                  <div className="pt-3">
                    <DossierForm projectId={projectId} title={title} />
                  </div>
                </Fold>
              </>
            )}
          </div>
        )}
      </DocumentCard>
      {f && (
        <>
          <SignaturesSection
            projectId={projectId}
            projectTitle={projectTitle}
            f={f}
            direction={direction}
          />
          <StepsPanel projectId={projectId} f={f} />
        </>
      )}
    </div>
  );
}
