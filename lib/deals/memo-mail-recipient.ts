import { z } from "zod";

// « À » of the memo's mail, written by its sender (Sacha 02/12/2026: « je
// devrais pouvoir ajouter un e-mail »): one address, checked the same way in
// the form and in the action (mailDealMemo), and the name the sending keeps.
// Shared by the browser and the server: no query here.

/** One address, no header slipped in (zod refuses spaces and line breaks). */
export const memoAddress = z.email().max(320);

type Known = {
  // The address PDS OS knew, and its contact.
  to: { name: string; email: string } | null;
  // The contact the memo is addressed to, even without an address.
  contact: string | null;
};

const sameAddress = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/** The address written is not the one the deal knows. */
export function isNewAddress(known: Known, email: string): boolean {
  return !known.to || !sameAddress(known.to.email, email);
}

/** Whom the memo went to, by name: the known contact for its own address,
 * the contact without one for the address written for him, else the
 * address itself (another person, whose name PDS OS does not know). */
export function memoRecipientName(known: Known, email: string): string {
  if (known.to && sameAddress(known.to.email, email)) return known.to.name;
  if (!known.to && known.contact) return known.contact;
  return email.trim();
}

/** A new contact's name read from its address (« malo.rive@… » → « Malo
 * Rive »), offered in the question and corrected by whoever keeps it. */
export function nameFromAddress(email: string): string {
  const local = email.trim().split("@")[0] ?? "";
  return local
    .split(/[._+-]+/)
    .filter((part) => part && !/^\d+$/.test(part))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
