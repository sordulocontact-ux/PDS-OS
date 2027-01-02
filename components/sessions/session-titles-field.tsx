"use client";

import { SearchPicker } from "@/components/catalog/search-picker";
import { FieldFrame } from "@/components/ui/form-layout";
import { NameChip, NameChips } from "@/components/ui/name-chip";
import { sessions } from "@/lib/i18n/fr/sessions";

const fr = { sessions };

/**
 * « Titres ou maquettes » of a new session (02/01/2027): the titles of the
 * chosen projects listed first, every other one found by typing; the chosen
 * ones as chips, once each.
 */
export function SessionTitlesField({
  titles,
  suggested,
  value,
  onChange,
  onPick,
  error,
}: {
  titles: Record<string, string>;
  // The chosen projects' titles; empty: no project, the list as it is.
  suggested: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
  onPick: (id: string) => void;
  error?: string;
}) {
  const t = fr.sessions.form;
  const first = new Set(suggested);
  const ids = [
    ...suggested.filter((id) => id in titles),
    ...Object.keys(titles).filter((id) => !first.has(id)),
  ];
  return (
    <FieldFrame
      label={t.titles}
      error={error}
      errorId="titleIds-error"
      className="gap-2"
    >
      <input type="hidden" name="titleIds" value={JSON.stringify(value)} />
      <SearchPicker
        label={t.titles}
        placeholder={t.titlesPlaceholder}
        options={ids.map((id) => ({ id, label: titles[id] }))}
        suggestedIds={first.size > 0 ? first : undefined}
        limit={first.size > 0 ? first.size : undefined}
        excludedIds={new Set(value)}
        onPick={(id) => {
          onChange([...value, id]);
          onPick(id);
        }}
        noResultLabel={t.noTitle}
        allSelectedLabel={t.allTitles}
        invalid={Boolean(error)}
        describedBy={error ? "titleIds-error" : undefined}
        chosen={
          value.length > 0 ? (
            <NameChips>
              {value.map((id) => (
                <NameChip
                  key={id}
                  name={titles[id] ?? id}
                  onRemove={() => onChange(value.filter((v) => v !== id))}
                  removeLabel={t.removeTitle(titles[id] ?? id)}
                />
              ))}
            </NameChips>
          ) : null
        }
      />
    </FieldFrame>
  );
}
