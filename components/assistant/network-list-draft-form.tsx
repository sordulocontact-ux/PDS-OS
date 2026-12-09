"use client";

import type { FormProps } from "@/components/assistant/record-draft-forms";
import { AddToListForm } from "@/components/network/lists/add-to-list-form";
import { NewListForm } from "@/components/network/lists/new-list-button";
import { RemoveFromListForm } from "@/components/network/lists/remove-from-list-form";
import type {
  NetworkListDraft,
  NetworkListPeopleDraft,
} from "@/lib/assistant/draft-records";
import { assistantRecords } from "@/lib/i18n/fr/assistant-records";
import { networkListRoutes } from "@/lib/network/lists-types";

const fr = { assistantRecords };

/** PO's list of the Réseau: the real « Nouvelle liste » form, pre-filled. */
export function NetworkListDraftForm({
  draft,
  onSaved,
  onCancel,
}: FormProps<NetworkListDraft>) {
  return (
    <NewListForm
      initial={draft.values}
      stay
      // Saved: the card shows the link (onSaved); the panel stays open.
      onDone={() => undefined}
      onCancel={onCancel}
      onSaved={(id) =>
        onSaved({
          label: fr.assistantRecords.listLink,
          href: networkListRoutes.list(id),
        })
      }
    />
  );
}

/**
 * People PO adds to a list, takes out of it or moves to another: the forms
 * of the lists, pre-filled (the people as pills, the list chosen), saved by
 * the person.
 */
export function NetworkListPeopleDraftForm({
  draft,
  onSaved,
  onCancel,
}: FormProps<NetworkListPeopleDraft>) {
  const { action, list, toList, contacts, lists } = draft.values;
  const saved = (id: string) =>
    onSaved({
      label: fr.assistantRecords.listLink,
      href: networkListRoutes.list(id),
    });
  if (action === "remove")
    return (
      <RemoveFromListForm
        listId={list.id}
        people={contacts}
        // Saved: the card shows the link (onSaved); the panel stays open.
        onDone={() => undefined}
        onCancel={onCancel}
        onSaved={() => saved(list.id)}
      />
    );
  return (
    <AddToListForm
      lists={lists}
      people={contacts}
      from={action === "move" ? { id: list.id } : undefined}
      defaultListId={action === "move" ? toList?.id : list.id}
      stay
      onDone={() => undefined}
      onCancel={onCancel}
      onSaved={(to) => saved(to.id)}
    />
  );
}
