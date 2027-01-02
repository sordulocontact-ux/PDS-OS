import type { ReactNode } from "react";

import { DossierForm } from "@/components/legal/formalities/dossier-form";
import { OpenFormalityButton } from "@/components/legal/formalities/open-formality-button";
import { DocumentCard } from "@/components/ui/document-card";
import { ToneCallout } from "@/components/ui/tone-callout";
import { readPhonoSplit } from "@/lib/legal/formalities/participants";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { signedReturns } from "@/lib/i18n/fr/signed-returns";
import { FILLING } from "@/lib/legal/formalities/editable";
import type {
  FormalityView,
  TitleFormality,
} from "@/lib/legal/formalities/types";
import { formatDay } from "@/lib/utils/day";

import { BulletinRead } from "./bulletin-read";
import { BulletinView } from "./bulletin-view";

const fr = { legalDocuments, legalFormalities, signedReturns };

/**
 * One title's SACEM 725, a document on one page (proto « Le bulletin
 * SACEM » V2, Sacha 02/01/2027): filled, what is left to fill, who takes
 * part with their shares, the work; generated, where it stands with the one
 * thing left to do, the same people with their signatures, the work.
 * « Modifier » puts the form back in its place.
 */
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
  const latest = f?.documents[0];
  const form = f && <DossierForm projectId={projectId} title={title} />;
  return (
    // A document being composed: narrower than the page and centred
    // (Sacha, 21/12/2026).
    <DocumentCard
      className="mx-auto w-full max-w-3xl"
      name={title.title}
      line={[
        readPhonoSplit(title.formality?.values.phono_split?.value).no_publisher
          ? t.uneditedWork
          : t.definitions.SACEM_725_EDITED_WORK,
        latest && fr.legalDocuments.bulletin.generatedOn(formatDay(latest.at)),
      ]
        .filter(Boolean)
        .join(" · ")}
      action={
        f || locked ? null : (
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
        <div className="section-card @container flex flex-col gap-6 p-4 md:p-6">
          <Notices f={f} />
          {FILLING.includes(f.status) ? (
            form
          ) : (
            <BulletinView
              // A new version starts read again.
              key={latest?.version ?? 0}
              read={
                <BulletinRead
                  projectId={projectId}
                  projectTitle={projectTitle}
                  title={title}
                  f={f}
                  direction={direction}
                />
              }
              form={form}
            />
          )}
        </div>
      )}
    </DocumentCard>
  );
}

/** What the SACEM said, what a correction reopened, why some signatures are
 * missing, and that a version no longer holds. */
function Notices({ f }: { f: FormalityView }): ReactNode {
  const t = fr.legalFormalities.page;
  const replaced =
    FILLING.includes(f.status) && f.signatures.some((s) => s.superseded);
  return (
    <>
      {f.status === "rejected" && f.rejectionReason && (
        <ToneCallout tone="danger">{f.rejectionReason}</ToneCallout>
      )}
      {f.reopened.length > 0 && (
        <ToneCallout tone="warning">
          {t.reopened(
            f.reopened
              .map((k) => fr.legalFormalities.fields[k] ?? k)
              .join(", "),
          )}
        </ToneCallout>
      )}
      {f.partialReason && !FILLING.includes(f.status) && (
        <ToneCallout tone="neutral">
          {t.partialDone(f.partialReason)}
        </ToneCallout>
      )}
      {replaced && (
        <ToneCallout tone="info">
          {fr.signedReturns.sacem.supersededNote}
        </ToneCallout>
      )}
    </>
  );
}
