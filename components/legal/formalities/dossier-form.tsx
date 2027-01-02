"use client";

import { useState } from "react";

import { useLegalAction } from "@/components/legal/use-legal-action";
import { downloadPdf } from "@/components/ui/pdf-export-button";
import { routes } from "@/lib/auth/redirects";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { saveFormalityValues } from "@/lib/legal/formalities/actions";
import { civilName } from "@/lib/legal/formalities/bulletin-lines";
import { SACEM_725_FIELDS } from "@/lib/legal/formalities/definition";
import type { Dossier } from "@/lib/legal/formalities/dossier";
import { fieldStates } from "@/lib/legal/formalities/field-states";
import {
  countLeft,
  lackingRows,
  missingFields,
  pendingLines,
} from "@/lib/legal/formalities/left-to-fill";
import {
  onBulletin,
  readCreators,
  readPhonoSplit,
  readPublishers,
} from "@/lib/legal/formalities/participants";
import type { Shared } from "@/lib/legal/formalities/phono-lines";
import { generateFormality } from "@/lib/legal/formalities/step-actions";
import type { TitleFormality } from "@/lib/legal/formalities/types";
import { WORK_KEYS } from "@/lib/legal/formalities/work-facts";
import { legalDemarcheHref } from "@/lib/ui/legal-steps";
import { fileNamePart } from "@/lib/utils/file-name-part";

import { useBulletinEditing } from "./bulletin-view";
import { confirmedEntries, initialEntries } from "./dossier-entries";
import { DossierFooter } from "./dossier-footer";
import { PeopleList } from "./people-list";
import { TodoSection } from "./todo-section";
import { useDossierAutosave } from "./use-dossier-autosave";
import { useDossierErrors } from "./use-dossier-errors";
import { useRows } from "./use-rows";
import { WorkSection } from "./work-section";

const fr = { legalDocuments, legalFormalities };

// Saved as it is filled while no version was generated (Sacha, 10/11/2026).
const AUTOSAVED = ["collecting_data", "ready_to_generate"];

const FIELD_KEYS = new Set(SACEM_725_FIELDS.map((x) => x.key));

/**
 * The SACEM bulletin being filled, on one page (proto « Le bulletin SACEM »
 * V2, Sacha 02/01/2027): what is missing first, then who takes part and
 * their shares, then the work, every value corrected where it is read; one
 * confirmation at the foot, and « Générer la version à signer ».
 */
export function DossierForm({
  projectId,
  title,
}: {
  projectId: string;
  title: TitleFormality;
}) {
  const b = fr.legalDocuments.bulletin;
  const f = title.formality!;
  const view = useBulletinEditing();
  // A dossier saved before 09/11/2026 (one quality and one Phono share per
  // creator) is read as participants and shares by category.
  const [entries, setEntries] = useState(() => initialEntries(title));
  const { pending, run } = useLegalAction();
  const autosave = useDossierAutosave({
    projectId,
    formalityId: f.id,
    entries,
    enabled: AUTOSAVED.includes(f.status),
  });
  // One confirmation at the foot, asked again after a change.
  const [checked, setChecked] = useState(false);
  const values = Object.fromEntries(
    Object.entries(entries).map(([k, e]) => [k, e.value]),
  );
  const sourceOf = (key: string) =>
    title.prefill[key]?.source ?? f.values[key]?.source ?? null;
  // What the SACEM reopened is confirmed at the foot, as the rest.
  const missing = f.missing.filter((code) => !code.startsWith("to_verify:"));
  const items = fieldStates({
    entries,
    sourceOf,
    reopened: new Set<string>(),
    missing,
  });
  const { root, errors, markEdited, attempt } = useDossierErrors(
    missing,
    values,
    pending,
  );

  const shared: Shared = {
    creators: readCreators(values.creators),
    publishers: readPublishers(values.publishers),
    split: readPhonoSplit(values.phono_split),
  };
  const [lacking] = useState(() => lackingRows(missing));
  const rows = {
    creators: useRows(shared.creators.length, lacking.creators),
    publishers: useRows(shared.publishers.length, lacking.publishers),
  };
  // The participants without a role when the page opened.
  const [roleRows] = useState(() =>
    shared.creators.flatMap((c, i) =>
      !c.performer_only && c.roles.length === 0 ? [String(i)] : [],
    ),
  );

  // « À compléter »: what misses, and what was filled there since — kept in
  // place, nothing jumps away —, and what the SACEM reopened.
  const fieldsLeft = missingFields(
    items,
    FIELD_KEYS,
    missing.includes("title_provisional"),
  );
  const [kept, setKept] = useState<readonly string[]>(() =>
    f.reopened.filter((k) => WORK_KEYS.some((w) => w === k)),
  );
  const todo = SACEM_725_FIELDS.map((x) => x.key).filter(
    (k) => fieldsLeft.includes(k) || kept.includes(k),
  );
  const pendings = pendingLines(projectId, title, values);
  const left = countLeft({
    fields: fieldsLeft,
    pending: pendings,
    shared,
    missing,
    values,
  });

  const write = (next: Record<string, unknown>) => {
    setEntries((all) => ({
      ...all,
      ...Object.fromEntries(
        Object.entries(next).map(([k, value]) => [k, { value, typed: true }]),
      ),
    }));
    Object.keys(next).forEach(markEdited);
    const filling = Object.keys(next).filter((k) => fieldsLeft.includes(k));
    if (filling.length > 0)
      setKept((all) => [...new Set([...all, ...filling])]);
    setChecked(false);
  };
  const setShared = (next: Shared) => {
    const contracts = (list: Shared["publishers"]) =>
      list.map((p) => p.contract_id ?? "").join();
    write({
      ...(next.creators !== shared.creators && { creators: next.creators }),
      ...(next.publishers !== shared.publishers && {
        publishers: next.publishers,
      }),
      ...(next.split !== shared.split && { phono_split: next.split }),
      // « Copie jointe » only with every publisher's contract chosen
      // (JUR-25), read again when one of them changes.
      ...(contracts(next.publishers) !== contracts(shared.publishers) && {
        publishing_contract: {
          ...((values.publishing_contract as object | null) ?? {
            rubric_g: "",
          }),
          provided:
            next.publishers.length > 0 &&
            next.publishers.every((p) => p.contract_id),
        },
      }),
    });
  };

  const reopening = f.status === "action_required";
  const d: Dossier = {
    projectId,
    masterId: title.masterId,
    f,
    errors,
    value: <T,>(key: string, fallback: T) =>
      (values[key] as T | null | undefined) ?? fallback,
    text: (key) =>
      typeof values[key] === "string" ? (values[key] as string) : "",
    set: (key, value) => write({ [key]: value }),
    editable: (key) => !reopening || f.reopened.includes(key),
    source: (key) => {
      const source = entries[key]?.typed ? null : sourceOf(key);
      return source && b.proposed(source);
    },
    shared,
    setShared,
  };

  const save = async () => {
    await autosave.settle();
    const saved = await saveFormalityValues(
      projectId,
      title.masterId,
      f.id,
      checked ? confirmedEntries(entries, f.reopened) : entries,
    );
    if (saved.ok) autosave.saved();
    return saved;
  };
  const generate = () => {
    attempt();
    const now = lackingRows(
      missing.filter((code) =>
        items.some((i) => i.key === code && i.state === "missing"),
      ),
    );
    rows.creators.show(now.creators);
    rows.publishers.show(now.publishers);
    if (left > 0 || !checked) return;
    run(
      async () => {
        const saved = await save();
        return saved.ok ? generateFormality(projectId, f.id) : saved;
      },
      () => view?.setEditing(false),
      fr.legalFormalities.transitions.generated,
    );
  };

  const hasSplit =
    Boolean(title.splitShares) || missing.some((c) => c.startsWith("split_"));
  return (
    <div ref={root} className="flex flex-col gap-6">
      <TodoSection
        d={d}
        keys={todo}
        roleRows={roleRows}
        rows={rows.creators}
        pending={pendings}
        left={left}
        arranger={shared.creators.some(
          (c) => onBulletin(c) && c.roles.includes("arranger"),
        )}
      />
      <PeopleList
        d={d}
        rows={rows}
        hasSplit={Boolean(title.splitShares)}
        fromSplit={
          Boolean(title.prefill.phono_from_split) && !entries.creators?.typed
        }
        splitHref={
          hasSplit
            ? legalDemarcheHref(projectId, "split", title.masterId)
            : null
        }
      />
      <WorkSection d={d} hidden={todo} borrowings={title.borrowings} />
      <DossierFooter
        signers={[
          ...shared.creators
            .filter((c) => c.signs && onBulletin(c))
            .map((c) => civilName(c) || c.pseudonym),
          ...shared.publishers.map((p) => p.name),
        ].filter((name) => name.trim())}
        checked={checked}
        onCheck={setChecked}
        tried={errors !== null}
        left={left}
        pending={pending}
        autosave={autosave.state}
        onGenerate={generate}
        onDraft={() =>
          run(save, () => {
            void downloadPdf(
              routes.formalityDraftPdf(f.id),
              b.draftName(fileNamePart(title.title, "Titre")),
              b.pdfFailed,
            );
          })
        }
        onCancel={view ? () => view.setEditing(false) : undefined}
      />
    </div>
  );
}
