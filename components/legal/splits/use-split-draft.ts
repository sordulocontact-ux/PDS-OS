"use client";

import { useState } from "react";

import { usePickerLoad } from "@/components/network/use-picker-load";
import {
  canMergeRoles,
  draftOf,
  isLyricRole,
  isMusicRole,
  mergeRoles,
  type CreatorDraft,
  type PublishingHint,
  type SplitDraft,
} from "@/lib/legal/splits/draft";
import {
  listSplitPeople,
  listSplitPublishers,
} from "@/lib/legal/splits/party-actions";
import type { SplitLine } from "@/lib/legal/splits/queries";
import type { CreatorRole } from "@/lib/legal/splits/shares";
import { normalizeSearch } from "@/lib/utils/search";

/** Which question a creator is listed under. */
export type SplitKind = "lyrics" | "music";

/** The role a person takes in the list they are picked in: the credit's
 * when it fits the question, else the one the question asks for. */
function roleIn(
  kind: SplitKind,
  credit: CreatorRole | null,
  current: CreatorRole | null,
): CreatorRole {
  if (kind === "lyrics") {
    if (credit && isLyricRole(credit)) return credit;
    return current && isLyricRole(current) ? current : "author";
  }
  if (credit && isMusicRole(credit)) return credit;
  return current && isMusicRole(current) ? current : "composer";
}

const same = (a: CreatorDraft, b: CreatorDraft) =>
  (a.contactId !== null && a.contactId === b.contactId) ||
  (a.name.trim() !== "" && normalizeSearch(a.name) === normalizeSearch(b.name));

const EMPTY: Omit<CreatorDraft, "key"> = {
  name: "",
  role: null,
  contactId: null,
  creditId: null,
  share: "",
  mode: null,
  publisher: null,
  coedition: false,
  source: null,
  fromDeal: false,
};

/** The split editor's draft (lib/legal/splits/draft.ts), and the people
 * and publishers it may name (read once, again after an addition to the
 * Réseau). */
export function useSplitDraft(
  masterId: string,
  initial: SplitLine[],
  hints: Record<string, PublishingHint>,
  initialInstrumental: boolean,
) {
  const [instrumental, setInstrumentalState] = useState(initialInstrumental);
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
    instrumental,
    // Ticked: the words list is emptied (a person who also composed stays
    // in the music list).
    setInstrumental: (on: boolean) => {
      setInstrumentalState(on);
      if (!on) return;
      setDraft((d) => ({
        ...d,
        creators: d.creators.flatMap((c) =>
          c.role === "author" || c.role === "adapter"
            ? []
            : c.role === "author_composer"
              ? [{ ...c, role: "composer" as const }]
              : [c],
        ),
      }));
    },
    // Picking a person in a list: fills what PDS OS knows of their
    // publisher and their role for this question; someone already listed
    // under the other question becomes one line (words and music).
    pickIn: (
      kind: SplitKind,
      key: number,
      change: Partial<CreatorDraft>,
      credit: CreatorRole | null,
    ) =>
      setDraft((d) => {
        const hint = change.contactId ? hints[change.contactId] : undefined;
        const row = d.creators.find((c) => c.key === key);
        if (!row) return d;
        const next: CreatorDraft = {
          ...row,
          ...change,
          ...(hint && {
            mode: hint.mode,
            coedition: hint.coedition,
            source: hint.source,
          }),
          role: roleIn(kind, credit, row.role),
        };
        // « Issu du deal » stays with the deal's person, not the row.
        next.fromDeal = row.fromDeal && same(row, next);
        const other = d.creators.find(
          (c) =>
            c.key !== key && same(c, next) && canMergeRoles(c.role, next.role),
        );
        if (!other)
          return {
            ...d,
            creators: d.creators.map((c) => (c.key === key ? next : c)),
          };
        return {
          ...d,
          creators: d.creators.flatMap((c) =>
            c.key === key
              ? []
              : c.key === other.key
                ? [
                    {
                      ...c,
                      role: mergeRoles(c.role, next.role),
                      fromDeal: c.fromDeal || next.fromDeal,
                    },
                  ]
                : [c],
          ),
        };
      }),
    add: (kind: SplitKind) =>
      setDraft((d) => ({
        ...d,
        creators: [
          ...d.creators,
          {
            key: Math.max(-1, ...d.creators.map((c) => c.key)) + 1,
            ...EMPTY,
            role: kind === "lyrics" ? "author" : "composer",
          },
        ],
      })),
    // Taken off one list: a person on both stays on the other.
    remove: (kind: SplitKind, key: number) =>
      setDraft((d) => ({
        ...d,
        creators: d.creators.flatMap((c) => {
          if (c.key !== key) return [c];
          if (c.role !== "author_composer") return [];
          return [{ ...c, role: kind === "lyrics" ? "composer" : "author" }];
        }),
      })),
    setPublisherShare: (key: string, share: string) =>
      setDraft((d) => ({
        ...d,
        publisherShares: { ...d.publisherShares, [key]: share },
      })),
    setNote: (note: string) => setDraft((d) => ({ ...d, note })),
  };
}
