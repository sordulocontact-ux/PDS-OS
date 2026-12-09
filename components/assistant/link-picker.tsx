"use client";

import { useId, useState } from "react";

import { AppSearchResults } from "@/components/shell/app-search-results";
import { useAppSearch } from "@/components/shell/use-app-search";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { SearchField } from "@/components/ui/search-field";
import { linkOfHit, type PoLink } from "@/lib/assistant/links";
import { assistant } from "@/lib/i18n/fr/assistant";
import { shell } from "@/lib/i18n/fr/shell";
import type { SearchHit } from "@/lib/search/types";

const fr = { assistant, shell };

/**
 * « Lier un projet, un artiste… » (the « + » and « @ » of PO's box): the
 * ⌘K's search, its records only, above the box. A pick links the record to
 * the question and closes; the field keeps the keyboard (↑ ↓, Entrée).
 */
export function LinkPicker({
  open,
  onOpenChange,
  anchor,
  linked,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchor: React.RefObject<HTMLElement | null>;
  linked: PoLink[];
  onPick: (link: PoLink) => void;
}) {
  const t = fr.assistant.links;
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const typed = query.trim();
  const search = useAppSearch(typed, open && typed.length > 0);
  const hits = typed
    ? search.hits.filter((hit) => {
        const link = linkOfHit(hit);
        return (
          link &&
          !linked.some((l) => l.group === link.group && l.id === link.id)
        );
      })
    : [];
  const current = Math.min(active, Math.max(hits.length - 1, 0));

  function pick(hit: SearchHit | undefined) {
    const link = hit && linkOfHit(hit);
    if (!link) return;
    onPick(link);
    change(false);
  }

  function change(next: boolean) {
    // A closed picker hears outside presses and Échap too: only a real
    // change counts, or it would take the focus from elsewhere.
    if (next === open) return;
    if (!next) {
      setQuery("");
      setActive(0);
    }
    onOpenChange(next);
  }

  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverContent
        anchor={anchor}
        side="top"
        align="start"
        className="w-[min(24rem,calc(100vw-2rem))] gap-2 p-2"
      >
        <SearchField
          autoFocus
          role="combobox"
          aria-label={t.searchLabel}
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={
            hits[current] ? `${listId}-${current}` : undefined
          }
          placeholder={t.search}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (
              (event.key === "ArrowDown" || event.key === "ArrowUp") &&
              hits.length
            ) {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              setActive((current + step + hits.length) % hits.length);
            } else if (event.key === "Enter") {
              event.preventDefault();
              pick(hits[current]);
            }
          }}
        />
        <AppSearchResults
          id={listId}
          rows={hits}
          active={current}
          onHover={setActive}
          onPick={(row) => row.group !== "action" && pick(row)}
        />
        {typed && !hits.length && (
          <p className="px-2 py-4 text-center text-body-sm text-[color:var(--text-secondary)]">
            {search.pending
              ? fr.shell.appSearch.loading
              : fr.shell.appSearch.none(typed)}
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
