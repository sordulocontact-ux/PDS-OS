// « Contacter » from a list of the Réseau (Ibé, 30/11/2026; ticket
// « Réseau : entrée par dossiers », decision 7): who receives each e-mail
// and the message as she reads it. Pure and client-safe: the window shows
// with it what the server sends with it (lib/network/list-contact-actions.ts),
// the server deciding again from the addresses it read itself.

import type { NetworkKind } from "@/lib/network/types";
import { isEmail } from "@/lib/utils/email";

/** One e-mail goes to one person: never more per sending. */
export const CONTACT_LIST_MAX = 50;
export const CONTACT_SUBJECT_MAX = 500;
export const CONTACT_MESSAGE_MAX = 20000;

/** Replaced by the code, for each recipient, by her first name. */
export const FIRST_NAME_TOKEN = "{prénom}";

/** Who is written to: the person, or the manager linked to her artist. */
export type ContactVia = "self" | "manager";
export const CONTACT_VIAS = ["self", "manager"] as const;

type Reachable = {
  name: string;
  kind: NetworkKind;
  pictureUrl: string | null;
  email: string | null;
};

/** A person of the list as the window shows her: only what the viewer may
 * read (a private contact's coordinates stay empty for who may not). */
export type ContactRecipient = Reachable & {
  contactId: string;
  phone: string | null;
  tiktok: string | null;
  manager: (Reachable & { id: string }) | null;
};

/** Who an e-mail goes to, and whether it is her manager. */
export type ContactTarget = Reachable & { email: string; isManager: boolean };

/** A list's row, as the page reads it (structural: ListContact fits). */
export function recipientOf(contact: {
  id: string;
  name: string;
  kind: NetworkKind;
  pictureUrl: string | null;
  email: string | null;
  phone: string | null;
  tiktok: string | null;
  manager: (Reachable & { id: string }) | null;
}): ContactRecipient {
  return {
    contactId: contact.id,
    name: contact.name,
    kind: contact.kind,
    pictureUrl: contact.pictureUrl,
    email: contact.email,
    phone: contact.phone,
    tiktok: contact.tiktok,
    manager: contact.manager,
  };
}

// An address the server would send to: a well-formed one, lowercased.
function addressOf(value: string | null): string | null {
  const address = value?.trim().toLowerCase() ?? "";
  return address && isEmail(address) ? address : null;
}

/** The ways a person can be written to: herself, her manager, both, none. */
export function viasOf(recipient: ContactRecipient): ContactVia[] {
  return [
    ...(addressOf(recipient.email) ? (["self"] as const) : []),
    ...(recipient.manager && addressOf(recipient.manager.email)
      ? (["manager"] as const)
      : []),
  ];
}

/** Herself when she has an address, else her manager's; null: by mail, nobody. */
export function defaultVia(recipient: ContactRecipient): ContactVia | null {
  return viasOf(recipient)[0] ?? null;
}

/** Who receives the e-mail for this choice; null when that one has no
 * address (never another one in its place). */
export function targetOf(
  recipient: ContactRecipient,
  via: ContactVia,
): ContactTarget | null {
  const who = via === "manager" ? recipient.manager : recipient;
  const email = who ? addressOf(who.email) : null;
  if (!who || !email) return null;
  return {
    name: who.name,
    kind: who.kind,
    pictureUrl: who.pictureUrl,
    email,
    isManager: via === "manager",
  };
}

/** A person's first name (the first word of her name); an organization's
 * whole name. */
export function firstNameOf(target: { name: string; kind: NetworkKind }) {
  const name = target.name.trim();
  if (target.kind === "organization") return name;
  return name.split(/\s+/)[0] || name;
}

/** The message as this recipient reads it: every « {prénom} » replaced. */
export function fillMessage(
  text: string,
  target: { name: string; kind: NetworkKind },
): string {
  return text.replaceAll(FIRST_NAME_TOKEN, firstNameOf(target));
}
