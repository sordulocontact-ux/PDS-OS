"use client";

import { useState, useTransition } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { NewTemplateDialog } from "@/components/legal/contracts/new-template-dialog";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { ReturnCallout } from "@/components/ui/return-callout";
import { toast } from "@/components/ui/toast";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import {
  agreementNatureItems,
  isAgreementNature,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";
import { decideAgreement } from "@/lib/legal/contracts/actions";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import { isOnlyPaid } from "@/lib/legal/contracts/no-deal";

const fr = { legalContracts, legalDocuments };

type Kind = "agreement" | "not_needed" | "to_confirm";

const feeText = (cents: number | null) =>
  cents === null ? "" : String(cents / 100).replace(".", ",");

/**
 * One person's contractual decision, in their side sheet (PDS MIC 3, 08 and
 * 09): « Un accord » of a nature (no template needed: it is chosen later, to
 * draft, here when the person is in the Réseau), « Pas d'accord nécessaire »
 * with why, or « À confirmer ». « Enregistrer la décision » saves this person
 * alone, at once; the toast names them and who is still to decide. Their
 * fiche never blocks it.
 */
export function DecisionEditor({
  projectId,
  row,
  organizationId,
  request,
  direction,
  onSaved,
  onRequested,
  secondary = false,
}: {
  projectId: string;
  row: AgreementRow;
  organizationId: string | null;
  request: RequestState | null;
  direction: string;
  onSaved: () => void;
  onRequested?: () => void;
  // Another gesture leads the sheet (« Générer le contrat »): in outline.
  secondary?: boolean;
}) {
  const t = fr.legalContracts.agreements;
  const d = t.decisions;
  const saved = row.decision;
  // What PDS OS knows is pre-filled: the decision saved, else an agreement
  // of the nature its roles call for, when they call for one.
  const [kind, setKind] = useState<Kind | null>(
    saved.kind === "undecided"
      ? row.proposal.nature
        ? "agreement"
        : null
      : saved.kind,
  );
  const [nature, setNature] = useState<AgreementNature | null>(
    saved.kind === "agreement" ? saved.nature : row.proposal.nature,
  );
  const [reason, setReason] = useState(
    saved.kind === "not_needed"
      ? saved.reason
      : row.existing
        ? t.existing(row.existing.title)
        : "",
  );
  const [template, setTemplate] = useState<string | null>(
    row.template?.id ?? null,
  );
  const [fee, setFee] = useState(feeText(row.proposal.feeCents));
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [pending, startTransition] = useTransition();

  const errors = {
    kind: tried && !kind ? d.choiceMissing : undefined,
    nature:
      tried && kind === "agreement" && !nature ? d.natureMissing : undefined,
    reason:
      tried && kind === "not_needed"
        ? !reason.trim()
          ? t.errors.reason
          : isOnlyPaid(reason)
            ? t.plan.onlyPaid
            : undefined
        : undefined,
  };
  const canAsk =
    row.compatible.length === 0 && organizationId !== null && !request?.pending;

  function save() {
    setTried(true);
    if (
      !kind ||
      (kind === "agreement" && !nature) ||
      (kind === "not_needed" && (!reason.trim() || isOnlyPaid(reason)))
    ) {
      requestAnimationFrame(() =>
        (!kind
          ? document.querySelector<HTMLElement>(
              `input[name="${CSS.escape(`decision-${row.key}`)}"]`,
            )
          : document.getElementById(
              kind === "agreement" ? `nature-${row.key}` : `reason-${row.key}`,
            )
        )?.focus(),
      );
      return;
    }
    startTransition(async () => {
      setError(null);
      const result = await decideAgreement({
        projectId,
        key: row.key,
        decision: kind,
        nature: kind === "agreement" ? nature : null,
        reason: kind === "not_needed" ? reason.trim() : null,
        templateId: kind === "agreement" ? template : null,
        fee: kind === "agreement" && template ? fee.trim() || null : null,
      });
      if (!result.ok) return setError(result.error);
      toast.success(d.saved(result.name), {
        description:
          result.remaining.length > 0
            ? d.remaining(result.remaining.join(", "))
            : undefined,
      });
      onSaved();
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <ChoiceCards<Kind>
        name={`decision-${row.key}`}
        legend={d.legend}
        required
        variant="list"
        value={kind}
        onChange={(value) => setKind(value)}
        choices={(["agreement", "not_needed", "to_confirm"] as const).map(
          (value) => ({ value, label: d.choices[value] }),
        )}
      />
      {errors.kind && <FormMessage kind="error">{errors.kind}</FormMessage>}
      {kind === "agreement" && (
        <OptionSelect
          id={`nature-${row.key}`}
          name={`nature-${row.key}`}
          label={d.nature}
          required
          placeholder={d.nature}
          items={agreementNatureItems()}
          defaultValue={nature}
          onValueChange={(value) =>
            setNature(isAgreementNature(value) ? value : null)
          }
          error={errors.nature}
        />
      )}
      {/* The template, a later choice made to draft: only for someone in
          the Réseau, never required to decide. */}
      {kind === "agreement" && row.contactId && (
        <div className="flex flex-col gap-3">
          <OptionSelect
            id={`template-${row.key}`}
            name={`template-${row.key}`}
            label={d.template}
            placeholder={
              row.compatible.length > 0 ? d.templateLater : t.plan.noTemplate
            }
            items={Object.fromEntries(
              row.compatible.map((o) => [o.id, o.label]),
            )}
            defaultValue={template}
            onValueChange={(value) => setTemplate(value)}
            action={
              canAsk
                ? {
                    label: t.plan.newTemplate,
                    onSelect: () => setCreating(true),
                  }
                : undefined
            }
          />
          {template && (
            <Field
              name={`fee-${row.key}`}
              label={
                row.proposal.feeFromFiche
                  ? `${t.columns.fee} · ${t.feeFromFiche}`
                  : t.columns.fee
              }
              aria-label={t.feeLabel(row.name)}
              inputMode="decimal"
              suffix="€"
              value={fee}
              onChange={(event) => setFee(event.target.value)}
            />
          )}
          {row.compatible.length === 0 && request?.pending && (
            <p className="text-caption text-[color:var(--text-secondary)]">
              {fr.legalDocuments.template.pending(request.name, direction)}
            </p>
          )}
          {row.compatible.length === 0 && request?.refusal && (
            <ReturnCallout
              by={request.refusal.by}
              outcome={fr.legalDocuments.template.refuseVerb}
              note={request.refusal.reason}
            />
          )}
        </div>
      )}
      {kind === "not_needed" && (
        <TextareaField
          id={`reason-${row.key}`}
          name={`reason-${row.key}`}
          label={t.plan.noDealWhy}
          hint={t.plan.noDealHint}
          required
          rows={3}
          maxLength={1000}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={errors.reason}
        />
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button
        type="button"
        variant={secondary ? "outline" : "default"}
        className="self-start"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={save}
      >
        {pending ? d.saving : d.save}
      </Button>
      {canAsk && (
        <NewTemplateDialog
          open={creating}
          onOpenChange={setCreating}
          organizationId={organizationId!}
          roles={row.formRoles}
          request={{ projectId, key: row.key, name: row.name }}
          onDone={onRequested}
        />
      )}
    </div>
  );
}
