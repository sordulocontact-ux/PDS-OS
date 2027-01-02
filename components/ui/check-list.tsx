"use client";

import { useDeferredValue, useState, type ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { SearchField } from "@/components/ui/search-field";
import { normalizeSearch } from "@/lib/utils/search";

export type CheckListOption = {
  id: string;
  label: string;
  detail?: string;
  // Whose initials or picture stand before the row (the label by default).
  face?: string;
  pictureUrl?: string | null;
};

/**
 * Several records ticked in a form, nothing saved before its button (Sacha,
 * 31/12/2026: a click must not add at once): a search over rows to tick, in
 * one frame. What is ticked stays so while the search changes. `create`: a
 * last row that makes the record searched for.
 */
export function CheckList({
  label,
  noResult,
  options,
  value,
  onChange,
  invalid = false,
  describedBy,
  create,
}: {
  // Names the search and says what it looks for.
  label: string;
  noResult: string;
  options: CheckListOption[];
  value: string[];
  onChange: (ids: string[]) => void;
  invalid?: boolean;
  describedBy?: string;
  create?: (query: string) => ReactNode;
}) {
  const [query, setQuery] = useState("");
  const needle = normalizeSearch(useDeferredValue(query));
  const ticked = new Set(value);
  const shown = needle
    ? options.filter((o) =>
        normalizeSearch(`${o.label} ${o.detail ?? ""}`).includes(needle),
      )
    : options;
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-input">
      <div className="border-b border-[color:var(--border-hairline)] p-2">
        <SearchField
          aria-label={label}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          placeholder={label}
          maxLength={100}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // Enter belongs to the search, not to the form around it.
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        />
      </div>
      <div className="flex max-h-60 flex-col overflow-y-auto overscroll-contain p-1">
        {shown.map((option) => (
          <label
            key={option.id}
            className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2 hover:bg-[var(--control-bg-hover)]"
          >
            <Checkbox
              checked={ticked.has(option.id)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [...value, option.id]
                    : value.filter((id) => id !== option.id),
                )
              }
            />
            <Avatar
              name={option.face ?? option.label}
              pictureUrl={option.pictureUrl ?? null}
              className="size-7 text-[length:var(--type-micro)]"
            />
            <span className="min-w-0 flex-1 truncate" title={option.label}>
              {option.label}
            </span>
            {option.detail && (
              <span className="max-w-[45%] shrink-0 truncate text-caption text-[color:var(--text-secondary)]">
                {option.detail}
              </span>
            )}
          </label>
        ))}
        {shown.length === 0 && (
          <p
            role="status"
            className="px-2 py-3 text-body-sm text-[color:var(--text-secondary)]"
          >
            {noResult}
          </p>
        )}
        {create?.(query.trim())}
      </div>
    </div>
  );
}
