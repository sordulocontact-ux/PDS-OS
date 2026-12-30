import type { PortalCardItem } from "@/components/portal/portal-sections";
import { ComplementForm } from "@/components/legal/forms/complement-form";
import { PublicForm } from "@/components/legal/forms/public-form";
import { RequesterNote } from "@/components/legal/forms/requester-note";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { portal } from "@/lib/i18n/fr/portal";
import type { PublicForm as PublicFormData } from "@/lib/legal/forms/public";

const fr = { legalForms, portal };

const t = fr.legalForms.public;

/** The sentence under the greeting: who asks, for what, how long. Null once
 * the fiche is no longer to fill. */
export function formIntro(
  form: Exclude<PublicFormData, { state: "expired" | "revoked" }>,
): string | null {
  if (form.state !== "open") return null;
  return form.project === null
    ? t.introNetwork(form.requester.organization)
    : t.intro(form.project, form.requester.organization);
}

/**
 * The fiche de renseignements as a card of a private page (ticket Juridique
 * 02): to fill while open, then « Fait ». On the fiche's own link (/f) and
 * on the person's page (/c): `linkKey` says which.
 */
export function formPortalCard({
  linkKey,
  form,
  withIntro = true,
}: {
  linkKey: string;
  form: Exclude<PublicFormData, { state: "expired" | "revoked" }>;
  // False on the fiche's own page: its sentence is under the page title.
  withIntro?: boolean;
}): PortalCardItem {
  const open = form.state === "open" || form.state === "complement";
  return {
    id: "ps-form",
    title:
      form.state === "complement" ? t.complement.title : fr.portal.form.title,
    state: open ? "todo" : "done",
    action: { label: fr.portal.form.action },
    order: 1,
    workflow: "legal",
    body:
      form.state === "open" ? (
        <PublicForm
          intro={withIntro ? formIntro(form) : null}
          // A Réseau fiche: no project, only what is kept on the person.
          network={form.project === null}
          token={linkKey}
          prefillRoles={form.prefill.roles}
          // Their own earlier answers win over what the project knows.
          known={{ ...form.prefill.answers, ...form.known }}
          requester={form.requester}
        />
      ) : form.state === "complement" ? (
        <>
          <ToneCallout tone="info">{t.complement.intro}</ToneCallout>
          {form.note && <p className="whitespace-pre-line">{form.note}</p>}
          <ComplementForm
            linkKey={linkKey}
            missing={form.missing}
            partial={form.self}
          />
          <RequesterNote requester={form.requester} />
        </>
      ) : (
        <>
          <p className="font-medium">{t.states[form.state]}</p>
          <RequesterNote requester={form.requester} />
        </>
      ),
  };
}
