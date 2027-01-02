"use client";

import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { ficheNeeded, ficheWished } from "@/lib/legal/forms/completeness";
import { Button } from "@/components/ui/button";
import { YesNoChoice, type YesNo } from "@/components/ui/yes-no-choice";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import {
  fieldsFor,
  type FormBlock,
  type FormRole,
} from "@/lib/legal/forms/definition";
import {
  categoryOfPicks,
  picksOfRoles,
  rolesOfPicks,
  type RolePick,
} from "@/lib/legal/forms/picks";
import type { FormRequester } from "@/lib/legal/forms/public";
import { checkSubmission } from "@/lib/legal/forms/schema";
import { submitLegalForm } from "@/lib/legal/forms/public-actions";

import { FormDone } from "./form-done";
import { FormFieldInput, fieldLabel } from "./form-field";
import { FormReview } from "./form-review";
import { DataUseNote, RequesterNote } from "./requester-note";
import { RoleStep } from "./role-step";

const fr = { legalForms };

/**
 * The fiche de renseignements of an outside person (ticket Juridique 02):
 * « La première question externe est « Quel est votre rôle sur ce projet ? »,
 * en multi-sélection avec Autre », then « un tronc commun, puis les blocs
 * utiles selon les rôles », what is known shown to confirm, never to type
 * again.
 */
export function PublicForm({
  intro,
  requester,
  ...props
}: Omit<FormStepsProps, "onSent"> & { intro: string | null }) {
  // Once sent, the end is alone in the card: no greeting, no « Une
  // question ? » twice, no data notice (retour d'Akili, 02/11/2026).
  const [sent, setSent] = useState<Sent | null>(null);
  if (sent)
    return (
      <FormDone
        differs={sent.differs}
        sentAt={sent.sentAt}
        requester={requester}
      />
    );
  return (
    <>
      {intro && <p className="text-muted-foreground">{intro}</p>}
      <FormSteps {...props} requester={requester} onSent={setSent} />
      <RequesterNote requester={requester} />
      <DataUseNote requester={requester} network={props.network} />
    </>
  );
}

type Sent = {
  differs: boolean;
  // When the fiche left: the receipt says it (JUR-14).
  sentAt: string;
};

type FormStepsProps = {
  token: string;
  // A Réseau fiche (no project): no project question, no contribution.
  network?: boolean;
  prefillRoles: FormRole[];
  known: Record<string, string>;
  requester: FormRequester;
  onSent: (sent: Sent) => void;
};

function FormSteps({
  token,
  network = false,
  prefillRoles,
  known,
  requester,
  onSent,
}: FormStepsProps) {
  const t = fr.legalForms;
  const [step, setStep] = useState<"roles" | "fields" | "review">("roles");
  const [picks, setPicks] = useState<RolePick[]>(() =>
    picksOfRoles(prefillRoles, known.category),
  );
  const roles = rolesOfPicks(picks);
  const [otherRole, setOtherRole] = useState("");
  // « Je réponds en mon nom » unless they say otherwise.
  const [answers, setAnswers] = useState<Record<string, string>>({
    entity_type: "person",
    ...known,
  });
  const [gates, setGates] = useState<Record<string, YesNo>>({});
  const [error, setError] = useState<string | null>(null);
  // Set by the first try: no error before it.
  const [tried, setTried] = useState(false);
  // What the server refused (the client checks the same list first).
  const [flagged, setFlagged] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  // « Artiste principal » and « Featuring » exclude each other.
  const toggle = (pick: RolePick) =>
    setPicks((current) =>
      current.includes(pick)
        ? current.filter((p) => p !== pick)
        : [
            ...current.filter(
              (p) =>
                !(
                  (pick === "main" && p === "featuring") ||
                  (pick === "featuring" && p === "main")
                ),
            ),
            pick,
          ],
    );
  // The contribution's category comes from the picks, never asked again.
  const category = categoryOfPicks(picks);
  const given = { ...answers, category: category ?? "" };

  const submit = () =>
    startTransition(async () => {
      setError(null);
      const result = await submitLegalForm(token, {
        roles,
        otherRole: otherRole || null,
        answers: given,
      });
      if (result.ok) {
        onSent({ differs: result.differs, sentAt: new Date().toISOString() });
      } else {
        setError(result.error);
        const flags = [...(result.missing ?? []), ...(result.invalid ?? [])];
        setFlagged(flags);
        // A field to fix: back to the fields, with it in red.
        if (flags.length > 0) setStep("fields");
      }
    });

  if (step === "roles")
    return (
      <RoleStep
        picks={picks}
        otherRole={otherRole}
        network={network}
        onToggle={toggle}
        onOtherRole={setOtherRole}
        onNext={() => setStep("fields")}
      />
    );

  const fields = fieldsFor(roles, { network, entity: answers.entity_type });
  const asked = fields.filter((field) => !field.derived);
  // Required: the fiche's own, and what the contract needs (an address for
  // a person, the company's details for a company, the IPI for a creator).
  const needed = new Set(ficheNeeded(roles, answers));
  const isRequired = (id: string, base?: boolean) =>
    Boolean(base) || needed.has(id);
  if (step === "review")
    return (
      <FormReview
        picks={picks}
        otherRole={otherRole}
        fields={asked}
        answers={answers}
        organization={requester.organization}
        pending={pending}
        error={error}
        onBack={() => setStep("fields")}
        onSend={submit}
      />
    );
  // What stops the fiche (the contract needs it, or it is malformed), and
  // what PDS wishes: asked in red too, but it can leave without.
  const checked = checkSubmission({
    roles,
    otherRole: otherRole || null,
    answers: given,
  });
  const blocking = checked.ok ? [] : [...checked.missing, ...checked.invalid];
  const wished = ficheWished(answers).filter(
    (id) => asked.some((f) => f.id === id) && !answers[id]?.trim(),
  );
  const toFix = asked
    .map((f) => f.id)
    .filter((id) => blocking.includes(id) || wished.includes(id));
  const review = (withoutWished = false) => {
    setError(null);
    setFlagged([]);
    setTried(true);
    const first = withoutWished
      ? toFix.find((id) => blocking.includes(id))
      : toFix[0];
    if (first) {
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStep("review");
  };
  const blocks = [...new Set(asked.map((f) => f.block))] as FormBlock[];
  const company = answers.entity_type === "company";
  const set = (id: string, value: string) =>
    setAnswers((current) => ({ ...current, [id]: value }));
  // A detail asked after « Oui » only: « Non » forgets what was typed.
  const gateOf = (id: string): YesNo | null =>
    gates[id] ?? (answers[id]?.trim() ? "yes" : null);
  const setGate = (id: string, value: YesNo) => {
    setGates((current) => ({ ...current, [id]: value }));
    if (value !== "yes") set(id, "");
  };
  return (
    <div className="flex flex-col gap-6">
      {blocks.map((block) => (
        <fieldset
          key={block}
          className="flex flex-col gap-4 rounded-2xl border bg-background p-4 sm:p-6"
        >
          <legend className="sr-only">{t.blocks[block]}</legend>
          <h2 className="text-lg font-semibold">{t.blocks[block]}</h2>
          {asked
            .filter((field) => field.block === block)
            // « Je n'ai pas d'éditeur » ticked: what was typed is kept.
            .filter(
              (field) =>
                field.id !== "publisher" || answers.no_publisher !== "yes",
            )
            .map((field) => {
              const hint =
                [
                  t.fieldHints[field.id],
                  known[field.id] && field.id !== "entity_type"
                    ? t.public.known
                    : null,
                ]
                  .filter(Boolean)
                  .join(" ") || undefined;
              const required = isRequired(field.id, field.required);
              const err =
                flagged.includes(field.id) ||
                (tried && toFix.includes(field.id))
                  ? answers[field.id]?.trim()
                    ? t.public.invalid
                    : (t.public.why[field.id] ?? t.public.required)
                  : undefined;
              const input = (
                <FormFieldInput
                  field={field}
                  label={fieldLabel(field.id, company)}
                  value={answers[field.id] ?? ""}
                  required={required}
                  hint={hint}
                  error={err}
                  onChange={(value) => set(field.id, value)}
                />
              );
              if (!field.gated) return <div key={field.id}>{input}</div>;
              const gate = gateOf(field.id);
              return (
                <div key={field.id} className="flex flex-col gap-3">
                  <p className="text-sm font-medium">{t.gates[field.id]}</p>
                  <YesNoChoice
                    name={`gate-${field.id}`}
                    legend={t.gates[field.id]}
                    labels={{ yes: t.public.yes, no: t.public.no }}
                    value={gate}
                    onChange={(value) => setGate(field.id, value)}
                  />
                  {gate === "yes" && input}
                </div>
              );
            })}
        </fieldset>
      ))}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      {tried && toFix.length > 0 && (
        <FormMessage kind="error">
          {t.public.toComplete(toFix.length)}
        </FormMessage>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {/* The only secondary gesture: outlined, never text alone (Sacha,
            06/11/2026, docs/DESIGN.md « Bouton secondaire »). */}
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={pending}
          onClick={() => setStep("roles")}
        >
          {t.public.back}
        </Button>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {tried &&
            wished.length > 0 &&
            !toFix.some((id) => blocking.includes(id)) && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => review(true)}
              >
                {t.public.withoutThem(wished.length)}
              </Button>
            )}
          <Button type="button" size="lg" onClick={() => review()}>
            {t.public.review.next}
          </Button>
        </div>
      </div>
    </div>
  );
}
