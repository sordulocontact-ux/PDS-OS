"use client";

import { IconCheck } from "nucleo-sharp-essential";
import Link from "next/link";

import { Field } from "@/components/auth/field";
import { StepSection } from "@/components/shell/journey/step-section";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { RequiredMark } from "@/components/ui/required-mark";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type { Dossier } from "@/lib/legal/formalities/dossier";
import type { Pending } from "@/lib/legal/formalities/left-to-fill";
import { creatorName } from "@/lib/legal/formalities/participants";
import { workLabel } from "@/lib/legal/formalities/work-facts";

import { changeCreator } from "./people-list";
import { RoleSelect } from "./role-select";
import type { Rows } from "./use-rows";
import { WorkControl } from "./work-control";

const fr = { legalBulletin, legalFormalities };

export type Contract = { provided: boolean; rubric_g: string };

/** « À compléter »: what the bulletin missed when the page opened, kept in
 * place while it is filled (nothing jumps away), with what is left counted
 * beside the title. */
export function TodoSection({
  d,
  keys,
  roleRows,
  rows,
  pending,
  left,
  arranger,
}: {
  d: Dossier;
  // The fields of the work, and « publishing_contract ».
  keys: readonly string[];
  // The participants without a role then, by their row.
  roleRows: readonly string[];
  rows: Rows;
  pending: Pending[];
  left: number;
  // An arranger is named: the arrangement's scope is required.
  arranger: boolean;
}) {
  const t = fr.legalBulletin.todo;
  const contract = d.value<Contract>("publishing_contract", {
    provided: false,
    rubric_g: "",
  });
  const roles = roleRows.flatMap((id) => {
    const i = rows.ids.indexOf(id);
    return i < 0 ? [] : [{ id, i, creator: d.shared.creators[i] }];
  });
  const rubric =
    keys.includes("publishing_contract") &&
    !contract.provided &&
    d.shared.publishers.length > 0;
  const fields = keys.filter((k) => k !== "publishing_contract");
  const body = fields.length + roles.length + pending.length > 0 || rubric;
  return (
    <StepSection
      title={
        left > 0 ? (
          t.title
        ) : (
          <span className="flex items-center gap-2">
            <IconCheck
              aria-hidden
              className="size-4.5 text-[color:var(--tone-success-fg)]"
            />
            {t.done}
          </span>
        )
      }
      aside={
        <span
          aria-live="polite"
          className="ml-auto text-sm text-muted-foreground"
        >
          {left > 0 && t.left(left)}
        </span>
      }
    >
      {body && (
        <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 pt-1 @xl:grid-cols-2">
          {pending.map((p) => (
            <div key={p.key} className="flex flex-col gap-0.5 @xl:col-span-2">
              <span className="text-sm font-medium">{p.label}</span>
              {p.text && (
                <span className="text-body-sm text-muted-foreground">
                  {p.text}
                </span>
              )}
              {p.href && p.link && (
                <Link
                  href={p.href}
                  // « Générer » refused: the first thing to go to.
                  data-to-confirm=""
                  className="w-fit text-sm underline underline-offset-4"
                >
                  {p.link}
                </Link>
              )}
            </div>
          ))}
          {fields.map((key) =>
            // Their control has no label of its own.
            key === "dep_dr" || key === "arrangement" ? (
              <div key={key} className="flex min-w-0 flex-col gap-1.5">
                <span className="flex min-h-5 items-center text-sm font-medium">
                  {workLabel(key)}
                  {(key === "dep_dr" || arranger) && <RequiredMark />}
                  {key === "dep_dr" && (
                    <span className="-my-1 ml-0.5">
                      <FactSourceHint
                        label={fr.legalFormalities.sharing.info}
                      />
                    </span>
                  )}
                </span>
                <WorkControl d={d} name={key} required={arranger} />
              </div>
            ) : (
              <WorkControl key={key} d={d} name={key} required />
            ),
          )}
          {roles.map(({ id, i, creator }) => (
            <RoleSelect
              key={id}
              id={`${d.f.id}-todo-role-${id}`}
              label={t.roleOf(creatorName(creator) || t.someone)}
              creator={creator}
              disabled={!d.editable("creators")}
              error={d.errors?.creators[i]?.roles}
              onChange={(patch) => changeCreator(d, i, patch)}
            />
          ))}
          {rubric && (
            <Field
              type="date"
              name={`${d.f.id}-rubric-g`}
              label={fr.legalFormalities.contract.rubricG}
              aria-required
              disabled={!d.editable("publishing_contract")}
              value={contract.rubric_g}
              error={d.errors?.fields.publishing_contract}
              onChange={(e) =>
                d.set("publishing_contract", {
                  ...contract,
                  rubric_g: e.target.value,
                })
              }
            />
          )}
        </div>
      )}
    </StepSection>
  );
}
