import "server-only";

import { fr } from "@/lib/i18n/fr";

type RpcError = { code?: string; message: string };

/** What the database refused on a list of the Réseau, in the user's words. */
export function listError(where: string, error: RpcError): string {
  const t = fr.network.lists.errors;
  const message = error.message;
  if (error.code === "42501") return t.forbidden;
  if (message.includes("list_not_found")) return t.notFound;
  if (message.includes("name_required")) return t.nameRequired;
  if (message.includes("name_too_long")) return t.nameTooLong;
  if (message.includes("contact_not_found")) return t.contactNotFound;
  if (message.includes("contact_not_in_list")) return t.notInList;
  if (message.includes("list_not_shared")) return t.notShared;
  if (message.includes("same_list")) return t.sameList;
  console.error(`${where}:`, message);
  return t.failed;
}
