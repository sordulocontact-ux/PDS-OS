"use client";

import { useState } from "react";

import { usePickerLoad } from "@/components/network/use-picker-load";
import {
  draftOf,
  HOUSE_KEY,
  type CreatorDraft,
  type PublishingHint,
  type SplitDraft,
} from "@/lib/legal/splits/draft";
import { chipsOf, roleOfChips } from "@/lib/legal/splits/holders";
import {
  listSplitPeople,
  listSplitPublishers,
  type SplitPersonOption,
} from "@/lib/legal/splits/party-actions";
import type { SplitLine } from "@/lib/legal/splits/queries";
import { isCreatorRole } from "@/lib/legal/splits/shares";
import { normalizeSearch } from "@/lib/utils/search";

/** A person about to be added: an option of the Réseau, or a name only. */
export type NewHolder = { option: SplitPersonOption | null; name: string };

const same = (a: Pick<CreatorDraft, "contactId" | "name">, b: NewHolder) =>
  (a.contactId !== null && a.contactId === b.option?.contactId) ||
  (b.name.trim() !== "" && normalizeSearch(a.name) === normalizeSearch(b.name));

/** The split editor's draft (lib/legal/splits/draft.ts): one list of
 * creators, each with what they made (the chips), their publisher and their
 * part; the publishers follow from the choices. The people and publishers
 * it may name are read once, again after an addition to the Réseau. */
export function useSplitDraft(
  masterId: string,
  initial: SplitLine[],
  hints: Record<string, PublishingHint>,
) {
  const [draft, setDraft] = useState<SplitDraft>(() =>
    draftOf(initial, (line) =>
      line.contactId ? (hints[line.contactId] ?? null) : null,
    ),
  );
  const people = usePickerLoad(() => listSplitPeople(masterId));
  const publishers = usePickerLoad(() => listSplitPublishers());

  const setCreator = (key: number, change: Partial<CreatorDraft>) =>
    setDraft((d) => ({
      ...d,
      creators: d.creators.map((c) =>
        c.key === key ? { ...c, ...change } : c,
      ),
    }));

  return {
    draft,
    people,
    publishers,
    setCreator,
    /** Whether this person is already in the split. */
    has: (person: NewHolder) => draft.creators.some((c) => same(c, person)),
    // « Ajouter une personne »: what PDS OS knows of them (their credit's
    // role, their publisher with its source), never a part.
    add: (person: NewHolder) =>
      setDraft((d) => {
        if (d.creators.some((c) => same(c, person))) return d;
        const contactId = person.option?.contactId ?? null;
        const hint = contactId ? hints[contactId] : undefined;
        const role = person.option?.role;
        const creator: CreatorDraft = {
          key: Math.max(-1, ...d.creators.map((c) => c.key)) + 1,
          name: person.option?.label ?? person.name.trim(),
          role: role && isCreatorRole(role) ? role : null,
          contactId,
          creditId: person.option?.creditId ?? null,
          share: "",
          mode: hint?.mode ?? null,
          publisher: null,
          coedition: hint?.coedition ?? false,
          source: hint?.source ?? null,
          fromDeal: false,
        };
        return { ...d, creators: [...d.creators, creator] };
      }),
    /** « Choisir sa fiche »: the lines known by this name only now name the
     * card; what was chosen or typed on them stays. */
    link: (name: string, card: { contactId: string; label: string }) =>
      setDraft((d) => {
        const hint = hints[card.contactId];
        return {
          ...d,
          creators: d.creators.map((c) =>
            c.contactId || c.name !== name
              ? c
              : {
                  ...c,
                  name: card.label,
                  contactId: card.contactId,
                  ...(c.mode === null &&
                    hint && {
                      mode: hint.mode,
                      coedition: hint.coedition,
                      source: hint.source,
                    }),
                },
          ),
        };
      }),
    remove: (key: number) =>
      setDraft((d) => ({
        ...d,
        creators: d.creators.filter((c) => c.key !== key),
      })),
    toggleRole: (key: number, side: "lyrics" | "music") =>
      setDraft((d) => ({
        ...d,
        creators: d.creators.map((c) => {
          if (c.key !== key) return c;
          const chips = chipsOf(c.role);
          chips[side] = !chips[side];
          return { ...c, role: roleOfChips(chips.lyrics, chips.music, c.role) };
        }),
      })),
    // « Éditeur : … »: the house, a publisher of the Réseau, or none. A
    // coedition stays only with a publisher of the Réseau.
    setPublisher: (
      key: number,
      value: string,
      named?: { contactId: string; name: string },
    ) =>
      setCreator(
        key,
        value === HOUSE_KEY
          ? { mode: "house", publisher: null, coedition: false, source: null }
          : value === "none"
            ? { mode: "none", publisher: null, coedition: false, source: null }
            : { mode: "other", publisher: named ?? null, source: null },
      ),
    setPublisherShare: (key: string, share: string) =>
      setDraft((d) => ({
        ...d,
        publisherShares: { ...d.publisherShares, [key]: share },
      })),
    setNote: (note: string) => setDraft((d) => ({ ...d, note })),
  };
}

export type SplitDraftState = ReturnType<typeof useSplitDraft>;
