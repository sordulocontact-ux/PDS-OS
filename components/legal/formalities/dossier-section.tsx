"use client";

import Link from "next/link";

import { Field } from "@/components/auth/field";
import { OptionSelect } from "@/components/projects/option-select";
import { StepSection } from "@/components/shell/journey/step-section";
import { routes } from "@/lib/auth/redirects";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import {
  SACEM_725_FIELDS,
  SACEM_GENRES,
  type FormalitySection,
  type PhonoSplit,
} from "@/lib/legal/formalities/definition";
import type { DossierErrors } from "@/lib/legal/formalities/field-errors";
import type { FieldStateEntry } from "@/lib/legal/formalities/field-states";
import {
  readCreators,
  readPhonoSplit,
  readPublishers,
} from "@/lib/legal/formalities/participants";
import type { TitleFormality } from "@/lib/legal/formalities/types";
import { legalDemarcheHref } from "@/lib/ui/legal-steps";

import { BorrowingLine } from "./borrowing-line";
import { CategoryShares } from "./category-shares";
import { DepDrField, type DepDr } from "./dep-dr-field";
import { ArrangementField, ContractField } from "./dossier-fields";
import { BulletinRow } from "./field-state";
import { PeopleEditor, type People } from "./people-editor";

const fr = { legalFormalities };

// The words the prefill and the SQL trigger put before a signed contract.
const SIGNED = "Contrat signé : ";

/**
 * One numbered section of the SACEM bulletin (recette Juridique V1, JUR-02:
 * Œuvre, Créateurs, Éditeurs, Répartition, Exploitation), every field in
 * place, each saying where its value stands (« Confirmé », « Proposé » with
 * its source, « Manquant ») — no list of checks apart. A value typed is kept
 * as typed.
 */
export function DossierSection({
  projectId,
  section,
  title,
  errors,
  editable,
  fromSplit,
  stateOf,
  others,
  text,
  obj,
  set,
  keys,
  part,
}: {
  projectId: string;
  section: FormalitySection;
  // Only these fields (« À choisir », « Repris par PDS OS », proto v3 of
  // 21/12/2026); all when absent. Nothing to show: nothing rendered.
  keys?: ReadonlySet<string>;
  // Inside one of those two blocks: without its numbered title; the
  // borrowings line goes with what PDS OS took.
  part?: "decide" | "filled" | "other";
  title: TitleFormality;
  errors: DossierErrors | null;
  editable: (key: string) => boolean;
  fromSplit: boolean;
  // A field's state; none: confirmed, or optional and empty.
  stateOf: (key: string) => FieldStateEntry | null;
  // What this section misses that no field answers.
  others: FieldStateEntry[];
  text: (key: string) => string;
  obj: <T>(key: string, fallback: T) => T;
  set: (key: string, value: unknown) => void;
}) {
  const t = fr.legalFormalities;
  const f = title.formality!;
  const creators = readCreators(obj<unknown>("creators", []));
  const publishers = readPublishers(obj<unknown>("publishers", []));
  const split = readPhonoSplit(obj<unknown>("phono_split", {}));
  const depDr = obj<DepDr>("dep_dr", {});
  // Participants and publishers change together: a category's shares
  // follow who is in it.
  const setPeople = (next: People) => {
    if (next.creators !== creators) set("creators", next.creators);
    if (next.publishers !== publishers) {
      set("publishers", next.publishers);
      // « Copie jointe » only with every publisher's contract chosen
      // (JUR-25).
      set("publishing_contract", {
        ...obj("publishing_contract", { provided: false, rubric_g: "" }),
        provided:
          next.publishers.length > 0 &&
          next.publishers.every((p) => p.contract_id),
      });
    }
  };
  const signedSource =
    f.values.publishing_contract?.source ??
    title.prefill.publishing_contract?.source ??
    "";
  const signedContractId = publishers.find((p) => p.contract_id)?.contract_id;
  const signedContract = signedSource.startsWith(SIGNED)
    ? {
        title: signedSource.slice(SIGNED.length),
        href: signedContractId ? routes.contract(signedContractId) : null,
      }
    : null;
  const arranger = creators.some(
    (c) => !c.performer_only && c.roles.includes("arranger"),
  );

  // A field's state, on its row: none when optional and empty.
  const rowState = (key: string, filled: boolean) => {
    const s = stateOf(key);
    if (s?.state === "optional") return {};
    if (!s) return filled ? { state: "confirmed" as const } : {};
    // Said in red under the field once « Générer » was tried: the grey
    // reason would say it a second time.
    const error = errors?.fields[key === "dep_dr" ? "dep_dr_check" : key];
    return {
      state: s.state,
      // DEP and DR: its own box « J'ai vérifié » says what is left.
      reason: error || key === "dep_dr" ? undefined : s.reason,
      invalid: Boolean(error),
      onConfirm:
        s.confirmable && editable(key)
          ? () => set(key, obj(key, null))
          : undefined,
    };
  };

  const fields = SACEM_725_FIELDS.filter(
    (field) => field.section === section && (!keys || keys.has(field.key)),
  );
  const borrowings = section === "work" && (!part || part === "filled");
  if (fields.length === 0 && others.length === 0 && !borrowings) return null;
  // One column, label above each field, 20 px between them (proto v3).
  const rows = (
    <div className="flex flex-col gap-5">
      {fields.map((field) => {
        const label = t.fields[field.key];
        const disabled = !editable(field.key);
        const value = text(field.key);
        return (
          <BulletinRow
            key={field.key}
            label={label}
            info={field.kind === "dep_dr" ? t.sharing.info : undefined}
            required={
              field.kind === "arrangement"
                ? arranger
                : field.kind === "contract"
                  ? publishers.length > 0
                  : field.kind === "genre" ||
                    field.kind === "dep_dr" ||
                    field.required
            }
            {...rowState(
              field.key,
              field.kind === "creators"
                ? creators.length > 0
                : field.kind === "publishers"
                  ? publishers.length > 0 || Boolean(split.no_publisher)
                  : field.kind === "phono_split"
                    ? true
                    : field.kind === "dep_dr"
                      ? Boolean(depDr.choice)
                      : value.trim() !== "",
            )}
            control={
              <>
                {(field.kind === "text" || field.kind === "date") && (
                  <Field
                    type={field.kind}
                    name={`${f.id}-${field.key}`}
                    label={label}
                    hideLabel
                    aria-required={field.required || undefined}
                    value={value}
                    disabled={disabled}
                    maxLength={2000}
                    error={errors?.fields[field.key]}
                    onChange={(e) => set(field.key, e.target.value)}
                  />
                )}
                {field.kind === "genre" && (
                  <OptionSelect
                    name={`${f.id}-genre`}
                    label={label}
                    // The row says « Genre * » already.
                    hideLabel
                    required
                    placeholder={t.genrePlaceholder}
                    items={Object.fromEntries(
                      [
                        ...SACEM_GENRES,
                        // A genre typed before the list stays chosen.
                        ...(value && !SACEM_GENRES.some((g) => g === value)
                          ? [value]
                          : []),
                      ].map((g) => [g, g]),
                    )}
                    defaultValue={value || null}
                    error={errors?.fields.genre}
                    onValueChange={(v) => set("genre", v)}
                  />
                )}
                {(field.kind === "creators" || field.kind === "publishers") && (
                  <PeopleEditor
                    part={field.kind}
                    masterId={title.masterId}
                    formalityId={f.id}
                    errors={errors}
                    people={{ creators, publishers }}
                    noPublisher={Boolean(split.no_publisher)}
                    disabled={disabled}
                    hasSplit={Boolean(title.splitShares)}
                    fromSplit={fromSplit}
                    onPeople={setPeople}
                    onNoPublisher={(none) =>
                      set("phono_split", { ...split, no_publisher: none })
                    }
                  />
                )}
                {field.kind === "phono_split" && (
                  <CategoryShares
                    id={`${f.id}-shares`}
                    creators={creators}
                    publishers={publishers}
                    split={split}
                    disabled={disabled}
                    errors={errors}
                    onPeople={setPeople}
                    onSplit={(next: PhonoSplit) => set("phono_split", next)}
                  />
                )}
                {field.kind === "dep_dr" && (
                  <DepDrField
                    id={f.id}
                    label={label}
                    value={depDr}
                    creators={creators}
                    publishers={publishers}
                    split={split}
                    errors={errors}
                    onChange={(v) => set("dep_dr", v)}
                  />
                )}
                {field.kind === "arrangement" && (
                  <ArrangementField
                    id={f.id}
                    label={label}
                    // Required once a creator is an arranger.
                    required={arranger}
                    disabled={disabled}
                    value={obj("arrangement", { scope: "", detail: "" })}
                    error={errors?.fields.arrangement}
                    onChange={(v) => set("arrangement", v)}
                  />
                )}
                {field.kind === "contract" && (
                  <ContractField
                    id={f.id}
                    // The signed contract by its name, opened from here
                    // (Sacha, 21/12/2026: « le contrat est vide ? »).
                    contract={signedContract}
                    // Without a copy, the rubric G is required as soon as
                    // there is a publisher (formality_missing).
                    required={publishers.length > 0}
                    disabled={disabled}
                    error={errors?.fields.publishing_contract}
                    value={obj("publishing_contract", {
                      provided: false,
                      rubric_g: "",
                    })}
                    onChange={(v) => set("publishing_contract", v)}
                  />
                )}
              </>
            }
          />
        );
      })}
      {borrowings && (
        <BorrowingLine projectId={projectId} borrowings={title.borrowings} />
      )}
      {others.map((o) =>
        // The title's Répartition, confirmed by everyone (spec PDS du
        // 15/12/2026 § 9): what it waits for, answered on its own page.
        o.key.startsWith("split_") ? (
          <BulletinRow
            key={o.key}
            state="missing"
            label={t.page.split}
            value={
              o.key === "split_disputed"
                ? t.page.splitDisputed
                : t.page.splitAwaited(o.key.split(":")[1] ?? "")
            }
            side={
              <Link
                href={legalDemarcheHref(projectId, "split", title.masterId)}
                className="text-sm underline underline-offset-4"
              >
                {t.page.openSplit}
              </Link>
            }
          />
        ) : (
          <BulletinRow key={o.key} state="missing" label={o.label} />
        ),
      )}
    </div>
  );
  return part ? (
    rows
  ) : (
    <StepSection title={t.sections[section]}>{rows}</StepSection>
  );
}
