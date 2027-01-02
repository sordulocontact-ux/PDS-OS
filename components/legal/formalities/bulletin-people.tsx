import { Fold } from "@/components/ui/fold";
import { StepSection } from "@/components/shell/journey/step-section";
import { StatusBadge } from "@/components/ui/status-badge";
import { textLinkClass } from "@/components/ui/text-link";
import { buttonVariants } from "@/components/ui/button";
import { emailEnabled } from "@/lib/email/send";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { signedReturns } from "@/lib/i18n/fr/signed-returns";
import { bulletinPeople } from "@/lib/legal/formalities/bulletin-lines";
import type { Signature } from "@/lib/legal/formalities/signature-view";
import type { FormalityView } from "@/lib/legal/formalities/types";
import { formatShare } from "@/lib/legal/splits/shares";
import { loadContactLinks } from "@/lib/portal/contact-links";
import { cn } from "@/lib/utils";
import { formatShortDay } from "@/lib/utils/day";

import { HouseSignature } from "./house-signature";
import { SignedOtherwiseButton, SignerLink } from "./signer-link";

const fr = { legalBulletin, legalFormalities, signedReturns };

const day = (value: string) => formatShortDay(value, { bare: true });

/**
 * « Participants et parts » of a generated bulletin: one line per person
 * with their share and where their signature stands (Sacha, 02/01/2027:
 * the same people were listed twice, once to sign, once for their share).
 */
export async function BulletinPeople({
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
  const t = fr.legalBulletin;
  const s = t.signature;
  const { canEdit, rows } = await loadContactLinks(projectId);
  const linkOf = (x: Signature) =>
    x.contactId ? rows.find((r) => r.contactId === x.contactId) : undefined;
  // The current version still waits for its signatures.
  const waiting = f.status === "signatures_pending";
  const state = (x: Signature | null) => {
    if (!x)
      return (
        <span className="text-caption text-muted-foreground">
          {t.people.noSign}
        </span>
      );
    if (x.status === "signed")
      return (
        <>
          <StatusBadge tone="success" size="sm">
            {x.signedOn || x.at
              ? s.signedOn(day((x.signedOn ?? x.at)!))
              : fr.signedReturns.portal.signedBadge}
          </StatusBadge>
          {x.via === "other" && (
            <span className="text-caption text-muted-foreground">
              {s.otherwise}
            </span>
          )}
        </>
      );
    // Sent since this version was made: an older e-mail was for another.
    const link = waiting ? linkOf(x)?.link?.sentAt : null;
    const since = f.documents[0]?.at;
    const sent =
      link && since && new Date(link) >= new Date(since) ? link : null;
    return (
      <>
        <StatusBadge tone={waiting ? "info" : "neutral"} size="sm">
          {waiting ? s.pending : s.none}
        </StatusBadge>
        {sent && (
          <span className="text-caption text-muted-foreground">
            {s.sentOn(day(sent))}
          </span>
        )}
      </>
    );
  };
  const gesture = (x: Signature | null) => {
    if (!x) return null;
    if (x.fileUrl)
      return (
        <a
          href={x.fileUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={t.docs.signedBy(x.signer)}
          className={cn(buttonVariants({ variant: "link" }), textLinkClass)}
        >
          {t.docs.signed}
        </a>
      );
    if (!waiting || x.status === "signed") return null;
    if (x.house)
      return f.canSignHouse ? (
        <HouseSignature projectId={projectId} signatureId={x.id} />
      ) : (
        <span className="text-caption text-muted-foreground">
          {s.waitFor(direction)}
        </span>
      );
    const signer = {
      projectId,
      formalityId: f.id,
      signatureId: x.id,
      signer: x.signer,
    };
    const row = linkOf(x);
    return row ? (
      <SignerLink
        {...signer}
        projectTitle={projectTitle}
        row={row}
        canEdit={canEdit}
        canEmail={emailEnabled() && Boolean(row.email)}
      />
    ) : (
      <SignedOtherwiseButton {...signer} />
    );
  };
  return (
    <StepSection title={t.people.title}>
      {/* Four columns shared by every line; on a narrow card the state and
          its gesture go under the name. */}
      <ul className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 @xl:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
        {bulletinPeople(f).map((p) => (
          <li
            key={p.key}
            className="col-span-full grid min-h-14 grid-cols-subgrid items-center gap-y-1 border-[color:var(--border-hairline)] py-2 not-first:border-t"
          >
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold break-words">{p.name}</span>
              <span className="text-caption text-muted-foreground">
                {p.detail}
              </span>
            </span>
            <span className="min-w-12 text-right tabular-nums @xl:order-last">
              {p.units === null ? "" : formatShare(p.units)}
            </span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {state(p.signature)}
            </span>
            <span className="flex justify-end">{gesture(p.signature)}</span>
          </li>
        ))}
      </ul>
      <ReplacedVersions f={f} />
    </StepSection>
  );
}

/** The versions a newer one replaced, with the signatures they had
 * (JUR-03), folded. */
function ReplacedVersions({ f }: { f: FormalityView }) {
  const r = fr.signedReturns.sacem;
  if (f.replaced.length === 0) return null;
  return (
    <Fold summary={r.replaced} className="mt-2">
      <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
        {f.replaced.map((v) => {
          const signed = v.signers.filter((x) => x.signed);
          return (
            <li key={v.version} className="break-words">
              {r.replacedLine(v.version, v.at ? day(v.at) : "", signed.length)}
              {signed.length > 0 &&
                ` : ${signed.map((x) => x.signer).join(", ")}`}
            </li>
          );
        })}
      </ul>
    </Fold>
  );
}
