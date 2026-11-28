"use client";

import Link from "next/link";

import { DecisionEditor } from "@/components/legal/contracts/decision-editor";
import type { RequestState } from "@/components/legal/contracts/mapping-row";
import { Button } from "@/components/ui/button";
import { SheetEntry } from "@/components/legal/confirmation/sheet-entries";
import { StatusBadge } from "@/components/ui/status-badge";
import { routes } from "@/lib/auth/redirects";
import { legal } from "@/lib/i18n/fr/legal";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import type { TitleContract } from "@/lib/legal/title-synthesis";
import { agreementTone, titleContractTone } from "@/lib/ui/state-tones";

const fr = { legal, legalContracts };

/** What the decision editor needs, given by the page. */
export type DecideContext = {
  projectId: string;
  agreements: AgreementRow[];
  organizationId: string | null;
  requests: Record<string, RequestState>;
  direction: string;
};

/** The contract's state, as a pill: its decision while open, the
 * agreement's state once decided. */
function stateOf(c: TitleContract) {
  if (c.status === "to_choose" || c.status === "to_confirm")
    return {
      tone: titleContractTone[c.status],
      label: fr.legal.titles.contractStatus[c.status],
    };
  return {
    tone: agreementTone[c.state],
    label: fr.legalContracts.agreements.states[c.state],
  };
}

/**
 * One person's contract on the title (PDS MIC 3, 05): who and their roles,
 * the nature decided (or proposed), its state, an agreement the Cadrage
 * declared with its document, what comes next. « Choisir » / « Modifier »
 * opens their decision under the line, saved alone (decideAgreement, as
 * « Contrats des intervenants »), the project's default proposed first.
 */
export function TitleContractRow({
  contract: c,
  decide,
  editing,
  onEdit,
  onSaved,
  canAct,
}: {
  contract: TitleContract;
  decide: DecideContext;
  editing: boolean;
  onEdit: (open: boolean) => void;
  onSaved: () => void;
  canAct: boolean;
}) {
  const t = fr.legal.titles.sheet;
  const row = decide.agreements.find((r) => r.key === c.personKey);
  // « Pas d'accord nécessaire » is its state already.
  const text = c.status === "not_needed" ? undefined : c.natureText;
  const open = c.status === "to_choose" || c.status === "to_confirm";
  const lines = [
    c.fromRule && !c.contractId ? t.fromRule : null,
    c.declared ? t.declared[c.declared] : null,
    // An open decision is the pill already.
    open ? null : c.next,
  ].filter((line): line is string => Boolean(line));
  const state = stateOf(c);
  const side = c.contractId ? (
    <Button
      variant="outline"
      size="sm"
      nativeButton={false}
      render={<Link href={routes.contract(c.contractId)} />}
    >
      {t.openContract}
    </Button>
  ) : canAct && row ? (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-expanded={editing}
      onClick={() => onEdit(!editing)}
    >
      {editing ? t.close : open ? t.choose : t.change}
    </Button>
  ) : undefined;

  return (
    <SheetEntry
      name={c.name}
      detail={c.roles}
      side={side}
      state={
        <>
          <StatusBadge tone={state.tone} size="sm">
            {state.label}
          </StatusBadge>
          {text && text !== state.label && <span>{text}</span>}
        </>
      }
      lines={lines}
      below={
        editing && row ? (
          <div className="border-t border-[color:var(--border-hairline)] pt-3">
            <DecisionEditor
              projectId={decide.projectId}
              // The project's default comes first, as the rule says.
              row={
                c.proposed
                  ? {
                      ...row,
                      proposal: { ...row.proposal, nature: c.proposed },
                    }
                  : row
              }
              organizationId={decide.organizationId}
              request={decide.requests[row.key] ?? null}
              direction={decide.direction}
              onSaved={() => {
                onEdit(false);
                onSaved();
              }}
            />
          </div>
        ) : undefined
      }
    />
  );
}
