import {
  SACEM_725_FIELDS,
  type Creator,
} from "@/lib/legal/formalities/definition";
import type { DossierErrors } from "@/lib/legal/formalities/field-errors";
import type { Entry } from "@/lib/legal/formalities/field-states";
import {
  readCreators,
  readPublishers,
} from "@/lib/legal/formalities/participants";
import type { TitleFormality } from "@/lib/legal/formalities/types";

/** The SACEM dossier's values when it opens: as saved, else from their
 * source (not typed), else empty. A dossier saved before 09/11/2026 (one
 * quality and one Phono share per creator) is read as participants and
 * shares by category. Pure. */
export function initialEntries(title: TitleFormality): Record<string, Entry> {
  const f = title.formality!;
  const read = (key: string, value: unknown) =>
    key === "creators"
      ? readCreators(value)
      : key === "publishers"
        ? readPublishers(value)
        : value;
  return Object.fromEntries(
    SACEM_725_FIELDS.map((field) => {
      const stored = f.values[field.key];
      const sourced = title.prefill[field.key];
      if (stored)
        return [
          field.key,
          {
            value:
              field.key === "creators"
                ? withFicheIdentity(
                    readCreators(stored.value),
                    sourced ? readCreators(sourced.value) : [],
                  )
                : read(field.key, stored.value),
            typed: stored.source === "Saisi",
          },
        ];
      if (sourced)
        return [
          field.key,
          { value: read(field.key, sourced.value), typed: false },
        ];
      return [field.key, { value: null, typed: true }];
    }),
  );
}

/** A participant saved before their fiche was validated keeps the name PDS
 * OS had (« Noé Castel » as last name, no first name, no IPI): their
 * identity is completed from the fiche, matched by contact, never by name,
 * and only where nobody typed anything (« ne jamais faire retaper »). */
function withFicheIdentity(saved: Creator[], known: Creator[]): Creator[] {
  return saved.map((c) => {
    const k = c.contact_id
      ? known.find((x) => x.contact_id === c.contact_id)
      : undefined;
    if (!k) return c;
    const bare = !c.first_name && !c.pseudonym && Boolean(k.first_name);
    return {
      ...c,
      ...(bare
        ? {
            last_name: k.last_name,
            first_name: k.first_name,
            pseudonym: k.pseudonym,
          }
        : {}),
      ...(!c.ipi && k.ipi ? { ipi: k.ipi } : {}),
    };
  });
}

/** Whether a miss, once tried, is in the folded « Ce que PDS OS a rempli »:
 * a field, or a participant, a publisher or a category's shares (said on
 * their own row), so the fold opens on it. */
export function missedIn(
  errors: DossierErrors | null,
  filled: ReadonlySet<string>,
): boolean {
  if (!errors) return false;
  const any = (o: object) => Object.keys(o).length > 0;
  return (
    Object.keys(errors.fields).some((k) =>
      filled.has(k === "dep_dr_check" ? "dep_dr" : k),
    ) ||
    (any(errors.creators) && filled.has("creators")) ||
    (any(errors.publishers) && filled.has("publishers")) ||
    (any(errors.sharing) && filled.has("phono_split"))
  );
}
