"use client";

import { useRef, useState } from "react";

import { Field } from "@/components/auth/field";
import { OptionSelect } from "@/components/projects/option-select";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { SACEM_GENRES } from "@/lib/legal/formalities/definition";
import type { Dossier } from "@/lib/legal/formalities/dossier";
import { workLabel } from "@/lib/legal/formalities/work-facts";

import { DepDrField, type DepDr } from "./dep-dr-field";
import { ArrangementField } from "./arrangement-field";

const fr = { legalFormalities };

/** The field of one information of the work, the same in « À compléter » and
 * in « L'œuvre ». `onDone`: in place of its value, where it closes — a choice
 * once made, a text on Entrée or when left; Échap puts the former one back. */
export function WorkControl({
  d,
  name,
  hideLabel = false,
  required = false,
  onDone,
}: {
  d: Dossier;
  name: string;
  hideLabel?: boolean;
  required?: boolean;
  onDone?: () => void;
}) {
  const t = fr.legalFormalities;
  const label = workLabel(name);
  const id = `${d.f.id}-${name}`;
  const error = d.errors?.fields[name];
  const disabled = !d.editable(name);
  // In place of its value, a text waits for the field to be left: emptied to
  // be retyped, it would otherwise go back to « À compléter » at once.
  const [draft, setDraft] = useState(() => d.text(name));
  // Échap leaves the field too, without what was typed.
  const dropped = useRef(false);

  if (name === "dep_dr")
    return (
      <DepDrField
        id={d.f.id}
        label={label}
        value={d.value<DepDr>("dep_dr", {})}
        shared={d.shared}
        disabled={disabled}
        error={error}
        onChange={(v) => {
          d.set("dep_dr", v);
          onDone?.();
        }}
      />
    );
  if (name === "arrangement")
    return (
      <ArrangementField
        id={d.f.id}
        label={label}
        required={required}
        disabled={disabled}
        value={d.value("arrangement", { scope: "", detail: "" })}
        error={error}
        onChange={(v) => {
          d.set("arrangement", v);
          // Some exploitations only: still to name.
          if (v.scope !== "specific") onDone?.();
        }}
      />
    );
  const value = d.text(name);
  if (name === "genre")
    return (
      <OptionSelect
        name={id}
        label={label}
        hideLabel={hideLabel}
        required
        placeholder={t.genrePlaceholder}
        items={Object.fromEntries(
          [
            ...SACEM_GENRES,
            // A genre typed before the list stays chosen.
            ...(value && !SACEM_GENRES.some((g) => g === value) ? [value] : []),
          ].map((g) => [g, g]),
        )}
        defaultValue={value || null}
        error={error}
        onValueChange={(v) => {
          d.set("genre", v);
          onDone?.();
        }}
      />
    );
  const date = name === "first_exploitation";
  const inPlace = Boolean(onDone) && !date;
  return (
    <Field
      type={date ? "date" : "text"}
      name={id}
      label={label}
      hideLabel={hideLabel}
      aria-required={required || undefined}
      autoFocus={inPlace}
      placeholder={name === "duration" ? "m:ss" : undefined}
      value={inPlace ? draft : value}
      disabled={disabled}
      maxLength={2000}
      error={error}
      onChange={(e) => {
        if (inPlace) return setDraft(e.target.value);
        d.set(name, e.target.value);
        onDone?.();
      }}
      onBlur={
        inPlace
          ? () => {
              if (!dropped.current && draft.trim() !== value.trim())
                d.set(name, draft.trim());
              onDone?.();
            }
          : undefined
      }
      onKeyDown={
        inPlace
          ? (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.blur();
              } else if (e.key === "Escape") {
                e.stopPropagation();
                dropped.current = true;
                e.currentTarget.blur();
              }
            }
          : undefined
      }
    />
  );
}
