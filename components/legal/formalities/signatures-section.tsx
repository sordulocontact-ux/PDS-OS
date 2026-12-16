import { PersonLink } from "@/components/portal/person-link";
import { loadContactLinks } from "@/lib/portal/contact-links";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { signedReturns } from "@/lib/i18n/fr/signed-returns";
import { EDITABLE } from "@/lib/legal/formalities/editable";
import {
  signatureBadge,
  signatureRole,
} from "@/lib/legal/formalities/signature-view";
import type { FormalityView } from "@/lib/legal/formalities/types";

import {
  FutureSigners,
  ReplacedVersions,
  SignatureFooter,
  SignatureRow,
} from "./signatures-list";

const fr = { legalFormalities, signedReturns };

/**
 * « Signatures », under the bulletin's card and no longer in it (Sacha,
 * 10/11/2026: « un peu comme on fait sur le master »): each signer with a
 * Réseau contact is THE link card of the app (`PersonLink`: copy,
 * « Relancer », « Nouveau lien », « Créer le lien » before one exists), its
 * pill saying the signature, how they signed under the link; PDS Éditions
 * and a signer without a contact, a line each. A change to the bulletin
 * makes them « Ne vaut plus »; the versions replaced stay folded (JUR-03).
 * Before the bulletin exists, who will sign it (UX test of 09/10/2026).
 */
export async function SignaturesSection({
  projectId,
  projectTitle,
  f,
  direction,
}: {
  projectId: string;
  projectTitle: string;
  f: FormalityView;
  // Who signs for PDS Éditions (« Claire Morel », else « la direction »).
  direction: string;
}) {
  const t = fr.legalFormalities.page;
  const r = fr.signedReturns.sacem;
  // Before the first signatures, who will sign is read above « Générer la
  // version à signer » (DossierForm) while the dossier can change.
  if (f.signatures.length === 0)
    return EDITABLE.includes(f.status) ? null : <FutureSigners f={f} />;
  const latest = f.documents[0];
  const gesture = (s: FormalityView["signatures"][number]) => ({
    projectId,
    formalityId: f.id,
    s,
    open: f.status === "signatures_pending" && !s.superseded,
  });
  const row = (s: FormalityView["signatures"][number]) => (
    <SignatureRow
      key={s.id}
      {...gesture(s)}
      canSignHouse={f.canSignHouse}
      direction={direction}
    />
  );
  // « Signatures » alone: the count is each card's, the version said only
  // from the second (une information une fois, audit du 04/12/2026).
  const version = latest?.version ?? 1;
  // When the bulletin left for each signer (their private link, sent).
  const { rows } = await loadContactLinks(projectId);
  const sentOf = new Map(
    rows.map((r) => [r.contactId, r.link?.sentAt ?? null]),
  );
  // The title says where it stands: waiting, or all signed (Ibé, D6).
  const current = f.signatures.filter((s) => !s.superseded);
  const signed = current.filter((s) => s.status === "signed").length;
  const done = current.length > 0 && signed === current.length;
  const heading = done
    ? t.signaturesDone
    : t.signaturesWaiting(signed, current.length);
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-medium">
        {version > 1 ? `${heading} · ${t.version(version)}` : heading}
      </h3>
      {f.signatures.some((s) => s.superseded) && (
        <ToneCallout tone="info">{r.supersededNote}</ToneCallout>
      )}
      {f.signatures.map((s) =>
        s.house || !s.contactId ? (
          row(s)
        ) : (
          <PersonLink
            key={s.id}
            projectId={projectId}
            projectTitle={projectTitle}
            contactId={s.contactId}
            lead={signatureRole(s)}
            badge={signatureBadge(s)}
            fallback={row(s)}
          >
            <SignatureFooter
              {...gesture(s)}
              sentAt={s.contactId ? (sentOf.get(s.contactId) ?? null) : null}
            />
          </PersonLink>
        ),
      )}
      <ReplacedVersions f={f} />
    </section>
  );
}
