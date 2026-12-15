"use server";

import { confirmField, passField } from "@/lib/framing/actions/brief";
import { fr } from "@/lib/i18n/fr";
import type { WriteResult } from "@/lib/utils/write-result";

import { ownedProject, writeDone } from "./action-rows";

// The Brief de sortie in conversation with PO (proto brief-questions,
// version 13, 14/12/2026): « Oui, c'est ça » under PO's recap and
// « Passer », for the two fields the Brief asks (the positioning, the
// public). The answers themselves go through saveBriefText. Every write
// through the session (RLS), by the project's owner.

const KEYS = ["positioning", "audiences"] as const;
type Key = (typeof KEYS)[number];
const invalid = { ok: false as const, error: fr.framing.errors.invalid_input };

/** « Oui, c'est ça »: what PO understood of the two fields confirmed. */
export async function confirmBriefTexts(
  projectId: string,
  keys: string[],
): Promise<WriteResult> {
  const wanted = keys.filter((k): k is Key =>
    (KEYS as readonly string[]).includes(k),
  );
  if (!(await ownedProject(projectId)) || wanted.length === 0) return invalid;
  for (const key of wanted) {
    const result = await confirmField(projectId, "strategy", key);
    if (!result.ok)
      return { ok: false, error: fr.framing.errors[result.error] };
  }
  return writeDone(projectId);
}

/** « Passer »: the field set aside, still required to send. */
export async function passBriefText(
  projectId: string,
  key: string,
): Promise<WriteResult> {
  if (!(KEYS as readonly string[]).includes(key)) return invalid;
  if (!(await ownedProject(projectId))) return invalid;
  const result = await passField(projectId, "strategy", key);
  if (!result.ok) return { ok: false, error: fr.framing.errors[result.error] };
  return writeDone(projectId);
}
