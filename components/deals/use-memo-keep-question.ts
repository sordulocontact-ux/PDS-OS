"use client";

import { useSyncExternalStore } from "react";

// « Enregistrer <adresse> dans le deal ? », asked once the memo left: the
// mail's form is gone by then (the page shows the memo awaited), so the
// question waits here and the deal's memo section asks it
// (DealMemoKeepQuestion).

export type KeepQuestion = {
  dealId: string;
  email: string;
  // The contact the address becomes his, null: a new contact.
  contact: string | null;
};

let current: KeepQuestion | null = null;
const listeners = new Set<() => void>();

function set(question: KeepQuestion | null) {
  current = question;
  for (const listener of listeners) listener();
}

export const askKeepRecipient = (question: KeepQuestion) => set(question);
export const clearKeepRecipient = () => set(null);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The question for this deal, if one waits. */
export function useMemoKeepQuestion(dealId: string): KeepQuestion | null {
  const question = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  return question?.dealId === dealId ? question : null;
}
