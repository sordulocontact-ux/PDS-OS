import {
  SACEM_725_FIELDS,
  type Creator,
} from "@/lib/legal/formalities/definition";
import { filled, type Entry } from "@/lib/legal/formalities/field-states";
import {
  onePerPerson,
  performersToReread,
} from "@/lib/legal/formalities/merge-participants";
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
      if (
        field.key === "performers" &&
        sourced &&
        performersToReread(stored, title.titleArtists)
      )
        return [field.key, { value: sourced.value, typed: false }];
      if (stored && field.key === "creators" && title.proposed)
        return [
          field.key,
          {
            value: withFicheIdentity(
              title.proposed,
              sourced ? readCreators(sourced.value) : [],
            ),
            typed: true,
          },
        ];
      if (stored)
        return [
          field.key,
          {
            value:
              field.key === "creators"
                ? withFicheIdentity(
                    onePerPerson(readCreators(stored.value)),
                    sourced ? readCreators(sourced.value) : [],
                  )
                : read(field.key, stored.value),
            typed: stored.source === "Saisi",
          },
        ];
      if (sourced && field.key === "creators")
        return [
          field.key,
          { value: onePerPerson(readCreators(sourced.value)), typed: false },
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

// An empty answer of each kind of field, written as such.
const EMPTY: Record<string, unknown> = {
  creators: [],
  publishers: [],
  phono_split: {},
  dep_dr: { choice: "" },
  arrangement: { scope: "", detail: "" },
  publishing_contract: { provided: false, rubric_g: "" },
};

/** The dossier once the foot's confirmation is checked: every value taken
 * from a source is the person's, DEP and DR are checked, and the main
 * artist's roles are confirmed. A field the SACEM reopened and left empty is
 * an answer too: not written, it would stay reopened for good. Pure. */
export function confirmedEntries(
  entries: Record<string, Entry>,
  reopened: readonly string[],
): Record<string, Entry> {
  return Object.fromEntries(
    Object.entries(entries).map(([key, entry]) => {
      // Left as proposed, it keeps following the title.
      if (key === "performers" && !entry.typed) return [key, entry];
      if (!filled(entry.value))
        return [
          key,
          reopened.includes(key)
            ? { value: entry.value ?? EMPTY[key] ?? "", typed: true }
            : entry,
        ];
      const value =
        key === "dep_dr"
          ? { ...(entry.value as object), checked: true }
          : key === "creators"
            ? readCreators(entry.value).map((c) =>
                c.main_artist && (c.roles.length > 0 || c.performer_only)
                  ? { ...c, confirmed: true }
                  : c,
              )
            : entry.value;
      return [key, { value, typed: true }];
    }),
  );
}
