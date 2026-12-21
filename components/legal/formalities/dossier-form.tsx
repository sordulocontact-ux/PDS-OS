"use client";

import { useState } from "react";

import { useLegalAction } from "@/components/legal/use-legal-action";
import { ToneCallout } from "@/components/ui/tone-callout";
import { downloadPdf } from "@/components/ui/pdf-export-button";
import { routes } from "@/lib/auth/redirects";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { saveFormalityValues } from "@/lib/legal/formalities/actions";
import { EDITABLE } from "@/lib/legal/formalities/editable";
import { SACEM_725_FIELDS } from "@/lib/legal/formalities/definition";
import { fieldStates } from "@/lib/legal/formalities/field-states";
import { generateFormality } from "@/lib/legal/formalities/step-actions";
import type { TitleFormality } from "@/lib/legal/formalities/types";
import { fileNamePart } from "@/lib/utils/file-name-part";

import { initialEntries } from "./dossier-entries";
import { DossierFooter } from "./dossier-footer";
import { DossierSection } from "./dossier-section";
import { DossierSections } from "./dossier-sections";
import { useDossierAutosave } from "./use-dossier-autosave";
import { useDossierErrors } from "./use-dossier-errors";

const fr = { legalDocuments, legalFormalities };

// The decisions the bulletin always asks of a person (audit, lot 5).
const DECISIONS = ["genre", "dep_dr", "first_exploitation"];
const PEOPLE = ["creators", "publishers", "phono_split"];

// Saved as it is filled while no version was generated (Sacha, 10/11/2026).
const AUTOSAVED = ["collecting_data", "ready_to_generate"];

// Codes said on their own field once « Générer » is tried (a participant's
// first name, a publisher's creators…), never as a line apart: a line under
// the section did not say where to fill it (Sacha, 10/11/2026). The lines
// left are what no field answers (five creators, three publishers).
const onAField = (code: string) =>
  /^(creator_|main_artist_|publisher_)/.test(code) || code.endsWith("_total");

/**
 * The SACEM bulletin on one page (recette Juridique V1, JUR-02 and JUR-03,
 * proto Juridique v3): five numbered sections, each field pre-filled from
 * its source, kept as typed and saying where it stands on its line; then
 * « Générer la version à signer » — refused, with the count, while
 * something misses or waits for a confirmation — or « Générer un
 * brouillon », marked « ne pas signer ».
 */
export function DossierForm({
  projectId,
  title,
}: {
  projectId: string;
  title: TitleFormality;
}) {
  const t = fr.legalFormalities;
  const b = fr.legalDocuments.bulletin;
  const f = title.formality!;
  // A dossier saved before 09/11/2026 (one quality and one Phono share per
  // creator) is read as participants and shares by category.
  const [initial] = useState(() => initialEntries(title));
  const [entries, setEntries] = useState(initial);
  const [refused, setRefused] = useState<string | null>(null);
  const { pending, run } = useLegalAction();
  const autosave = useDossierAutosave({
    projectId,
    formalityId: f.id,
    entries,
    enabled: AUTOSAVED.includes(f.status),
  });
  const sourceOf = (key: string) =>
    title.prefill[key]?.source ?? f.values[key]?.source ?? null;
  const items = fieldStates({
    entries,
    sourceOf,
    reopened: new Set(
      Object.entries(f.values)
        .filter(([, v]) => v.status === "to_verify")
        .map(([k]) => k),
    ),
    missing: f.missing,
  });
  const { root, errors, markEdited, attempt } = useDossierErrors(
    f.missing,
    Object.fromEntries(Object.entries(entries).map(([k, e]) => [k, e.value])),
    pending,
    { items, sourceOf },
  );
  const reopening = f.status === "action_required";
  const editable = (key: string) =>
    EDITABLE.includes(f.status) && (!reopening || f.reopened.includes(key));
  const set = (key: string, value: unknown) => {
    setEntries((all) => ({ ...all, [key]: { value, typed: true } }));
    markEdited(key);
    setRefused(null);
  };
  const text = (key: string) =>
    typeof entries[key]?.value === "string"
      ? (entries[key].value as string)
      : "";
  const obj = <T,>(key: string, fallback: T) =>
    (entries[key]?.value as T | null) ?? fallback;

  const fieldKeys = new Set(SACEM_725_FIELDS.map((x) => x.key));
  const stateOf = (key: string) => items.find((i) => i.key === key) ?? null;
  // A borrowing has its own line in « 1. Œuvre ».
  const othersOf = (section: string) =>
    items.filter(
      (i) =>
        !fieldKeys.has(i.key) &&
        i.section === section &&
        !i.key.startsWith("borrowing:") &&
        !onAField(i.key),
    );
  // « À décider » (audit du Juridique du 04/12/2026, lot 5): the four
  // decisions the bulletin always asks (genre, DEP/DR, first exploitation)
  // and whatever is missing or only proposed when the page opens — kept
  // while it is filled (nothing jumps away); the rest, what PDS OS filled
  // from confirmed sources, folded but readable, by its five sections.
  const [toDecide] = useState(
    () =>
      new Set(
        SACEM_725_FIELDS.map((x) => x.key).filter(
          (key) =>
            DECISIONS.includes(key) ||
            // Who created what and their shares, unless a split confirmed
            // by all gave them.
            (PEOPLE.includes(key) && !title.prefill.phono_from_split) ||
            items.some((i) => i.key === key && i.state === "missing"),
        ),
      ),
  );
  // Optional and empty when the page opens: PDS OS took nothing, so never
  // under « Repris par PDS OS » (Sacha, 21/12/2026); kept in place while it
  // is filled (nothing jumps away).
  const [optional] = useState(
    () =>
      new Set(
        items
          // The Phono parts are never empty: the usual rule computes them
          // from the participants, so they stay with what PDS OS took.
          .filter(
            (i) =>
              i.state === "optional" &&
              !toDecide.has(i.key) &&
              i.key !== "phono_split",
          )
          .map((i) => i.key),
      ),
  );
  const filledKeys = new Set(
    SACEM_725_FIELDS.map((x) => x.key).filter(
      (k) => !toDecide.has(k) && !optional.has(k),
    ),
  );
  // What PDS OS took from its sources, still to confirm by a person: one
  // gesture for them all, the fold readable before (« jamais repris sans
  // votre accord » kept, lot 5).
  const takenToConfirm = items.filter(
    (i) =>
      i.state === "proposed" &&
      i.confirmable &&
      filledKeys.has(i.key) &&
      editable(i.key),
  );
  const toConfirm = items.filter((i) => i.state === "proposed").length;
  const toFill = items.filter((i) => i.state === "missing").length;
  const save = async () => {
    await autosave.settle();
    const saved = await saveFormalityValues(
      projectId,
      title.masterId,
      f.id,
      entries,
    );
    if (saved.ok) autosave.saved();
    return saved;
  };

  // JUR-03: a change after generation makes a new version; the signatures
  // already given stop counting.
  const generated = ["document_ready", "signatures_pending", "ready_to_submit"];
  // The signatures read are the current version's.
  const signed = f.signatures.filter((x) => x.status === "signed").length;

  return (
    // One column, every field the card's whole width (Sacha, 21/12/2026:
    // fields stopping halfway across the document looked odd).
    <div ref={root} className="flex flex-col gap-4">
      {generated.includes(f.status) && (
        <ToneCallout tone="warning">{t.page.editWarning(signed)}</ToneCallout>
      )}
      <DossierSections
        // Filled, or modified once generated (it reopens « À décider »,
        // audit du 04/12/2026 § 6): the decisions first, the rest folded.
        twoSteps={EDITABLE.includes(f.status)}
        section={(section, keys, part) => (
          <DossierSection
            key={section}
            projectId={projectId}
            section={section}
            title={title}
            errors={errors}
            editable={editable}
            stateOf={stateOf}
            others={part && part !== "decide" ? [] : othersOf(section)}
            fromSplit={
              Boolean(title.prefill.phono_from_split) &&
              !entries.creators?.typed
            }
            text={text}
            obj={obj}
            set={set}
            keys={keys}
            part={part}
          />
        )}
        toDecide={toDecide}
        filled={filledKeys}
        optional={optional}
        taken={takenToConfirm.length}
        onConfirmTaken={() =>
          takenToConfirm.forEach((i) => set(i.key, obj(i.key, null)))
        }
      />
      {EDITABLE.includes(f.status) && (
        <DossierFooter
          f={f}
          refused={refused}
          pending={pending}
          autosave={autosave.state}
          onGenerate={() => {
            attempt();
            if (toFill + toConfirm > 0)
              return setRefused(b.notYet(toFill, toConfirm));
            run(
              async () => {
                const saved = await save();
                if (!saved.ok) return saved;
                return generateFormality(projectId, f.id);
              },
              undefined,
              t.transitions.generated,
            );
          }}
          onDraft={() =>
            run(save, () => {
              void downloadPdf(
                routes.formalityDraftPdf(f.id),
                b.draftName(fileNamePart(title.title, "Titre")),
                b.pdfFailed,
              );
            })
          }
        />
      )}
    </div>
  );
}
