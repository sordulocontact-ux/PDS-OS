// The Message-IDs of a thread, compared the same way whatever wrote them
// (nodemailer's « <id@host> », IMAP's envelope, a References header folded
// on several lines). Pure.

/** One Message-ID as a key: without its angle brackets, lowercased. */
export function messageIdKey(id: string | null | undefined): string | null {
  const key = id?.trim().replace(/^<|>$/g, "").trim().toLowerCase();
  return key || null;
}

/** The Message-IDs a header names (In-Reply-To, References), in order. */
export function messageIdsIn(header: string | null | undefined): string[] {
  if (!header) return [];
  const value = header.replace(/^[\w-]+\s*:/, "");
  const ids = [...value.matchAll(/<([^<>\s]+)>/g)].map((m) => m[1]);
  return ids
    .map(messageIdKey)
    .filter((id): id is string => id !== null)
    .filter((id, i, all) => all.indexOf(id) === i);
}
