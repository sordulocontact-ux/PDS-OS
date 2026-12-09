"use client";

import { useState } from "react";

import { MAX_LINKS, type PoLink } from "@/lib/assistant/links";
import { assistant } from "@/lib/i18n/fr/assistant";

/** The PDS OS records linked to the question being written (« + » and
 * « @ » of PO's box), the search open or not, and the limit's message. */
export function useComposerLinks() {
  const [links, setLinks] = useState<PoLink[]>([]);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return {
    links,
    picking,
    setPicking,
    error,
    /** False when the limit is reached (its message is then shown). */
    add(link: PoLink): boolean {
      if (links.length >= MAX_LINKS) {
        setError(assistant.links.max(MAX_LINKS));
        return false;
      }
      setLinks([...links, link]);
      return true;
    },
    remove(link: PoLink) {
      setLinks(links.filter((l) => l !== link));
      setError(null);
    },
    clear() {
      setLinks([]);
      setError(null);
    },
  };
}
